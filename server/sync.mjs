import { platforms } from '../src/data/platforms.js'
import { selectRows, valid } from '../src/features/coding/stats.js'
import { loadPlatform } from './providers.mjs'

// Validate each platform independently so outages never erase another history.
export async function refresh(
  saved = {},
  { load = loadPlatform, now = () => new Date(), warn = console.warn } = {},
) {
  const previous = selectRows(saved)
  const changes = await Promise.all(
    platforms.map(async (p) => {
      const old = previous[p.id]
      try {
        const asOf = now().toISOString()
        const data = await load(p, old)
        const row = { ...data, asOf, handle: p.handle }
        if (
          !valid(row, p.handle) ||
          row.solved === 0 ||
          row.history.length < (old?.history.length ?? 0) ||
          (old && row.history.at(-1).date < old.history.at(-1).date)
        ) {
          throw new Error('Invalid or truncated response')
        }
        return [p.id, row]
      } catch (error) {
        warn(
          p.id +
            ' refresh failed, retaining previous snapshot: ' +
            String(error?.message || error).slice(0, 120),
        )
        return [p.id, null]
      }
    }),
  )
  const latest = Object.fromEntries(changes)
  return {
    rows: selectRows(latest, previous),
    updated: changes.filter(([, r]) => r).map(([id]) => id),
  }
}
