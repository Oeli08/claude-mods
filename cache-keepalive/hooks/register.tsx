import type { EngineInterface, Register } from 'claude-code'

// Ping so lange vor Ablauf des Caches (ms).
const LEAD_MS = 90_000
// Sicherung: nach so vielen Pings schaltet sich der Modus selbst aus.
const MAX_PINGS = 6
// Ein Ping muss den Ablauf mindestens so weit nach hinten schieben (ms),
// sonst gilt er als wirkungslos und der Modus schaltet sich aus.
const MIN_GAIN_MS = 60_000
const PROMPT =
  'Keepalive-Ping. Antworte nur mit dem Wort OK, ohne Tools und ohne nachzudenken.'

let isOn = false
let pings = 0
let isBusy = false
let isPinging = false
let timer: { cancel: () => void } | undefined
let ticker: { cancel: () => void } | undefined
let nextAt = 0

let turnsSeen = 0
let isRegistered = false

async function ensureCommand($: EngineInterface) {
  if (isRegistered) return
  isRegistered = true
  try {
    await $.command.register({
      name: 'keepalive',
      description: 'Cache dieser Session per Ping warm halten: ein/aus',
    })
  } catch {
    isRegistered = false
  }
}

async function leftMs($: EngineInterface): Promise<number | undefined> {
  const at = (await $.session.usage()).promptCache?.expiresAt
  return at === undefined ? undefined : at - (await $.clock.now())
}

function fmt(ms: number | undefined): string {
  if (ms === undefined) return 'unbekannt'
  const s = Math.max(0, Math.round(ms / 1000))
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')} min`
}

function stop($: EngineInterface, why: string) {
  isOn = false
  timer?.cancel()
  timer = undefined
  ticker?.cancel()
  ticker = undefined
  $.ui.toast(`Keepalive aus: ${why}`)
  $.ui.invalidate('ui.render')
}

async function schedule($: EngineInterface) {
  timer?.cancel()
  timer = undefined
  if (!isOn) return

  const cache = (await $.session.usage()).promptCache
  const now = await $.clock.now()
  const left = cache?.expiresAt === undefined ? 0 : cache.expiresAt - now

  if (!cache || !cache.isWarm || left <= 0) {
    // Ein Ping auf einen kalten Cache würde den ganzen Chat neu schreiben.
    return stop($, 'Cache ist schon kalt')
  }

  const delay = Math.max(1_000, left - LEAD_MS)
  nextAt = now + delay
  timer = $.clock.after(delay, () => void ping($))
  $.ui.invalidate('ui.render')
}

async function ping($: EngineInterface) {
  if (!isOn || isPinging) return

  if (isBusy) {
    // Während einer Antwort hält der Cache sich selbst warm: später prüfen.
    timer = $.clock.after(10_000, () => void schedule($))
    return
  }

  const before = (await $.session.usage()).promptCache
  const now = await $.clock.now()

  if (!before?.isWarm || before.expiresAt === undefined || before.expiresAt <= now) {
    return stop($, 'Cache ist schon kalt')
  }

  isPinging = true
  try {
    const reply = await $.model.fork({ prompt: PROMPT })
    pings += 1

    if (!reply.isAnswered) {
      return stop($, `Ping fehlgeschlagen (${reply.reason})`)
    }

    const after = (await $.session.usage()).promptCache
    const gained = (after?.expiresAt ?? 0) - before.expiresAt
    $.ui.log(
      `keepalive: Ping ${pings}, Ablauf ${gained >= 0 ? '+' : ''}${Math.round(gained / 1000)}s, gelesen ${reply.usage.cache_read_input_tokens}, geschrieben ${reply.usage.cache_creation_input_tokens}`,
      { to: 'debug' },
    )

    if (gained < MIN_GAIN_MS) {
      return stop($, 'Ping hat den Cache nicht verlängert')
    }
    if (pings >= MAX_PINGS) {
      return stop($, `${MAX_PINGS} Pings erreicht`)
    }
  } finally {
    isPinging = false
  }

  await schedule($)
}

// Schaltet ein/aus und misst, ob der Cache dabei erneuert wurde.
async function toggle($: EngineInterface): Promise<string> {
  const turnsBefore = turnsSeen
  const before = await leftMs($)

  let status: string
  if (isOn) {
    stop($, 'ausgeschaltet')
    status = 'Keepalive ist aus.'
  } else {
    isOn = true
    pings = 0
    ticker?.cancel()
    ticker = $.clock.every(1_000, () => $.ui.invalidate('ui.render'))
    await schedule($)
    status = isOn
      ? `Keepalive an: Ping ${Math.round(LEAD_MS / 1000)}s vor Ablauf, höchstens ${MAX_PINGS} Pings.`
      : 'Keepalive konnte nicht starten.'
  }

  await $.clock.sleep(3_000)
  const after = await leftMs($)
  const jump = before === undefined || after === undefined ? undefined : after - before
  const note =
    jump !== undefined && jump > 5_000
      ? `Ablauf um ${Math.round(jump / 1000)} s verschoben: das Umschalten hat den Cache erneuert`
      : 'kein Sprung'

  return `${status} Messung: vorher ${fmt(before)}, 3 s danach ${fmt(after)} (${note}); Turns: ${turnsSeen - turnsBefore}.`
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await ensureCommand($)
    return next(e)
  })

  on('command.run', { command: 'keepalive' }, async $ => ({ text: await toggle($) }))

  on('turn.start', async ($, e, next) => {
    if (!e.agentId) {
      isBusy = true
      turnsSeen += 1
    }
    return next(e)
  })

  on('turn.complete', async ($, e, next) => {
    if (!e.agentId) {
      isBusy = false
      // Der Cache wurde gerade erneuert: Ping-Zeitpunkt neu berechnen.
      if (isOn) void schedule($)
    }
    return next(e)
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    // Nach einem Hot-Reload läuft session.start nicht immer erneut:
    // den Befehl dann hier nachtragen.
    await ensureCommand($)

    if (e.props.hasSurvey) {
      return next(e)
    }

    const now = await $.clock.now()
    const secs = Math.max(0, Math.round((nextAt - now) / 1000))
    const { Box, Button, Text } = $.ui.resolve(e)

    const label = isOn
      ? `♻ Keepalive an · Pings ${pings}/${MAX_PINGS} · ${isBusy ? 'Antwort läuft' : `nächster in ${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')} min`} `
      : '♻ Keepalive aus '

    return (
      <Box>
        <Text dimColor={!isOn}>{label}</Text>
        <Button
          key="keepalive-toggle"
          label={isOn ? 'Ausschalten' : 'Einschalten'}
          onPress={async () => $.ui.toast(await toggle($))}
        />
      </Box>
    )
  })
}
