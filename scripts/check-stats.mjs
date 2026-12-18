import { refresh } from '../server/sync.mjs'
import { solvedTotal } from '../src/features/coding/stats.js'
const { rows, updated } = await refresh()
console.table(
  Object.entries(rows).map(([name, r]) => ({
    platform: name,
    source: updated.includes(name) ? 'refreshed' : 'saved',
    solved: r?.solved,
    current: r?.current,
    peak: r?.peak,
    contests: r?.history.length,
    estimate: r?.estimated || false,
  })),
)
console.log('Three-profile total', solvedTotal(rows))
if (updated.length !== 3) process.exitCode = 1
