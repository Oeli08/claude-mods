import type { Register } from 'claude-code'

// Grobe Listenpreise in USD je 1 Mio. Eingabe-Tokens. Nur eine Schätzung.
const PRICE_PER_MTOK = { opus: 5, sonnet: 3, haiku: 1 } as const
const FALLBACK_PRICE = 3

// Faktoren relativ zum normalen Eingabepreis.
const READ_FACTOR = 0.1
const WRITE_FACTOR = { '5m': 1.25, '1h': 2 } as const

let model = ''
let timer: { cancel: () => void } | undefined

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

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    timer?.cancel()
    timer = $.clock.every(1_000,() => $.ui.invalidate('ui.render'))
    return next(e)
  })

  on('turn.step', async function* ($, e, next) {
    if (!e.agentId) model = e.model
    return yield* next(e)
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

    const { Box, Text } = $.ui.resolve(e)

    if (isHot) {
      const color = leftMs < 60_000 ? 'red' : leftMs < 300_000 ? 'yellow' : 'green'

      return (
        <Box>
          <Text color={color}>🔥 Hot, noch {clock(leftMs)}</Text>
          <Text dimColor>
            {' '}· Cache {cache.ttl} · nächste Nachricht ca. {usd(hotCost)} (Kaltstart wäre ca. {usd(coldCost)})
          </Text>
        </Box>
      )
    }

    return (
      <Box>
        <Text color="cyan">🧊 Kalt</Text>
        <Text dimColor>
          {' '}· Aktivierung ca. {usd(coldCost)} für {kTokens} (hot nur ca. {usd(hotCost)}) · Schätzung
        </Text>
      </Box>
    )
  })
}
