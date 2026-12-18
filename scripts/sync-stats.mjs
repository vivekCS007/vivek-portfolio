import { refreshFile, writeStats } from '../server/file-stats.mjs'
import { platforms } from '../src/data/platforms.js'
import { solvedTotal } from '../src/features/coding/stats.js'

const { rows, updated } = await refreshFile()
for (const { id, name } of platforms) {
  const row = rows[id]
  const summary = row
    ? [row.solved + ' solved', row.history.length + ' contests', row.asOf].join(' / ')
    : 'no result yet'
  const message = name + ' — ' + summary
  if (updated.includes(id)) console.log(message)
  else
    console.warn(
      (process.env.GITHUB_ACTIONS ? '::warning::' : '') + 'Using saved data for ' + message,
    )
}
console.log('Total across the three profiles', solvedTotal(rows))
if (process.argv.includes('--publish')) await writeStats('dist/coding-stats.json', rows)
