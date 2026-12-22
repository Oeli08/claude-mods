import type { EngineInterface, Register } from 'claude-code'

// Grobe Listenpreise in USD je 1 Mio. Eingabe-Tokens. Nur eine Schätzung.
const PRICE_PER_MTOK = { opus: 5, sonnet: 3, haiku: 1 } as const
const FALLBACK_PRICE = 3

// Faktoren relativ zum normalen Eingabepreis.
const READ_FACTOR = 0.1
const WRITE_FACTOR = { '5m': 1.25, '1h': 2 } as const

// Keepalive: Ping so lange vor Ablauf des Caches (ms).
const LEAD_MS = 90_000
// Wählbare Höchstzahl an Pings je Pause (zwischen zwei Nachrichten).
const PING_STEPS = [1, 3, 6, 9, 12]
const DEFAULT_MAX_PINGS = 6
// Ein Ping muss den Ablauf mindestens so weit nach hinten schieben (ms),
// sonst gilt er als wirkungslos und Keepalive schaltet sich aus.
const MIN_GAIN_MS = 60_000
const PING_PROMPT =
  'Keepalive-Ping. Antworte nur mit dem Wort OK, ohne Tools und ohne nachzudenken.'

let model = ''
let timer: { cancel: () => void } | undefined

let isKeepalive = false
let pings = 0
let maxPings = DEFAULT_MAX_PINGS
let isBusy = false
let isPinging = false
let pingTimer: { cancel: () => void } | undefined
let nextAt = 0

function priceFor(name: string): number {
  const m = name.toLowerCase()
  if (m.includes('opus')) return PRICE_PER_MTOK.opus
  if (m.includes('sonnet')) return PRICE_PER_MTOK.sonnet
  if (m.includes('haiku')) return PRICE_PER_MTOK.haiku
  return FALLBACK_PRICE
}

function usd(x: number): string {
  return x < 0.01 ? '<$0.01' : `$${x.toFixed(2)}`
}

function clock(ms: number): string {
  const total = Math.max(0, Math.round(ms / 1000))
  const h = Math.floor(total / 3600)
  const m = Math.floor((total % 3600) / 60)
  const s = total % 60
  const mm = String(m).padStart(2, '0')
  const ss = String(s).padStart(2, '0')
  return h > 0 ? `${h}:${mm}:${ss} h` : `${m}:${ss} min`
}

function stopKeepalive($: EngineInterface, why: string) {
  isKeepalive = false
  pingTimer?.cancel()
  pingTimer = undefined
  $.ui.toast(`Keepalive aus: ${why}`)
  $.ui.invalidate('ui.render')
}

async function schedulePing($: EngineInterface) {
  pingTimer?.cancel()
  pingTimer = undefined
  if (!isKeepalive) return

  if (pings >= maxPings) {
    // Kontingent verbraucht: an bleiben, aber bis zur nächsten Nachricht ruhen.
    $.ui.invalidate('ui.render')
    return
  }

  const cache = (await $.session.usage()).promptCache
  const now = await $.clock.now()
  const left = cache?.expiresAt === undefined ? 0 : cache.expiresAt - now

  if (!cache || !cache.isWarm || left <= 0) {
    // Ein Ping auf einen kalten Cache würde den ganzen Chat neu schreiben.
    return stopKeepalive($, 'Cache ist schon kalt')
  }

  const delay = Math.max(1_000, left - LEAD_MS)
  nextAt = now + delay
  pingTimer = $.clock.after(delay, () => void ping($))
  $.ui.invalidate('ui.render')
}

async function ping($: EngineInterface) {
  if (!isKeepalive || isPinging) return

  if (isBusy) {
    // Während einer Antwort hält der Cache sich selbst warm: später prüfen.
    pingTimer = $.clock.after(10_000, () => void schedulePing($))
    return
  }

  const before = (await $.session.usage()).promptCache
  const now = await $.clock.now()

  if (!before?.isWarm || before.expiresAt === undefined || before.expiresAt <= now) {
    return stopKeepalive($, 'Cache ist schon kalt')
  }

  isPinging = true
  try {
    const reply = await $.model.fork({ prompt: PING_PROMPT })
    pings += 1

    if (!reply.isAnswered) {
      return stopKeepalive($, `Ping fehlgeschlagen (${reply.reason})`)
    }

    const after = (await $.session.usage()).promptCache
    const gained = (after?.expiresAt ?? 0) - before.expiresAt
    $.ui.log(
      `keepalive: Ping ${pings}, Ablauf ${gained >= 0 ? '+' : ''}${Math.round(gained / 1000)}s, gelesen ${reply.usage.cache_read_input_tokens}, geschrieben ${reply.usage.cache_creation_input_tokens}`,
      { to: 'debug' },
    )

    if (gained < MIN_GAIN_MS) {
      return stopKeepalive($, 'Ping hat den Cache nicht verlängert')
    }
    if (pings >= maxPings) {
      $.ui.toast(`Keepalive: ${pings} Pings erreicht, Pause bis zur nächsten Nachricht`)
    }
  } finally {
    isPinging = false
  }

  await schedulePing($)
}

async function toggleKeepalive($: EngineInterface) {
  if (isKeepalive) {
    return stopKeepalive($, 'ausgeschaltet')
  }

  isKeepalive = true
  pings = 0
  await schedulePing($)

  if (isKeepalive) {
    $.ui.toast(
      `Keepalive an: Ping ${Math.round(LEAD_MS / 1000)}s vor Ablauf, höchstens ${maxPings} Pings je Pause.`,
    )
  }
}

// Schaltet zur nächsten Stufe: 1 → 3 → 6 → 9 → 12 → 1.
async function cycleMaxPings($: EngineInterface) {
  maxPings = PING_STEPS[(PING_STEPS.indexOf(maxPings) + 1) % PING_STEPS.length]!
  $.ui.invalidate('ui.render')

  // Während einer Antwort plant turn.complete den Ping ohnehin neu.
  if (isKeepalive && !isBusy) await schedulePing($)
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    timer?.cancel()
    timer = $.clock.every(1_000, () => $.ui.invalidate('ui.render'))
    return next(e)
  })

  on('turn.step', async function* ($, e, next) {
    if (!e.agentId) model = e.model
    return yield* next(e)
  })

  // Eine neue Nachricht beginnt eine neue Pause: Zähler zurücksetzen.
  // Bewusst nicht an turn.start, damit kein interner Lauf das Limit aushebelt.
  on('prompt.submit', async ($, e, next) => {
    pings = 0
    return next(e)
  })

  on('turn.start', async ($, e, next) => {
    if (!e.agentId) isBusy = true
    return next(e)
  })

  on('turn.complete', async ($, e, next) => {
    if (!e.agentId) {
      isBusy = false
      // Der Cache wurde gerade erneuert: Ping-Zeitpunkt neu berechnen.
      if (isKeepalive) void schedulePing($)
    }
    return next(e)
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    const usage = await $.session.usage()
    const cache = usage.promptCache

    if (e.props.hasSurvey || !cache) {
      return next(e)
    }

    const now = await $.clock.now()
    const leftMs = cache.expiresAt === undefined ? 0 : cache.expiresAt - now
    const isHot = cache.isWarm && leftMs > 0
    const tokens = cache.recacheTokens ?? usage.context.tokens ?? 0
    const price = priceFor(model)
    const hotCost = (tokens / 1_000_000) * price * READ_FACTOR
    const coldCost = (tokens / 1_000_000) * price * WRITE_FACTOR[cache.ttl]
    const kTokens = `${Math.round(tokens / 1000)}k Tokens`

    const { Box, Button, Text } = $.ui.resolve(e)

    const secs = Math.max(0, Math.round((nextAt - now) / 1000))
    const info = isBusy
      ? ' Antwort läuft'
      : pings >= maxPings
        ? ` ${pings}/${maxPings} · Pause`
        : ` ${pings}/${maxPings} · in ${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`

    // Lila = an, gedimmt = aus.
    const keepalive = isKeepalive ? (
      <Button key="keepalive-toggle" onPress={() => toggleKeepalive($)}>
        <Text color="magenta">♻ Keepalive</Text>
        <Text dimColor>{info}</Text>
      </Button>
    ) : (
      <Button key="keepalive-toggle" onPress={() => toggleKeepalive($)}>
        <Text dimColor>♻ Keepalive</Text>
      </Button>
    )

    const controls = (
      <Box gap={1}>
        {keepalive}
        <Button key="keepalive-count" onPress={() => cycleMaxPings($)}>
          <Text dimColor>×{String(maxPings)}</Text>
        </Button>
      </Box>
    )

    if (isHot) {
      const color = leftMs < 60_000 ? 'red' : leftMs < 300_000 ? 'yellow' : 'green'

      return (
        <Box justifyContent="space-between">
          <Box>
            <Text color={color}>🔥 Hot, noch {clock(leftMs)}</Text>
            <Text dimColor>
              {' '}· Cache {cache.ttl} · nächste Nachricht ca. {usd(hotCost)} (Kaltstart wäre ca. {usd(coldCost)})
            </Text>
          </Box>
          {controls}
        </Box>
      )
    }

    return (
      <Box justifyContent="space-between">
        <Box>
          <Text color="cyan">🧊 Kalt</Text>
          <Text dimColor>
            {' '}· Aktivierung ca. {usd(coldCost)} für {kTokens} (hot nur ca. {usd(hotCost)}) · Schätzung
          </Text>
        </Box>
        {controls}
      </Box>
    )
  })
}
