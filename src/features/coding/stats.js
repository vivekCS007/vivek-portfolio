import { platforms } from '../../data/platforms.js'
import { snapshot } from '../../data/snapshot.js'
const integer = (v, min, max) => Number.isInteger(v) && v >= min && v <= max
export function valid(row, handle) {
  if (
    !row ||
    row.handle !== handle ||
    !integer(row.solved, 0, 1e7) ||
    !integer(row.current, 1, 10000) ||
    !integer(row.peak, row.current, 10000) ||
    typeof row.level !== 'string' ||
    row.level.length > 60 ||
    !Array.isArray(row.history) ||
    !row.history.length ||
    row.history.length > 5000
  )
    return false
  if (typeof row.asOf !== 'string' || !Number.isFinite(Date.parse(row.asOf))) return false
  if (
    row.anchor &&
    (!Number.isFinite(Date.parse(row.anchor.at)) || !integer(row.anchor.total, 0, row.solved))
  )
    return false
  return row.history.every(
    (c, i, a) =>
      c &&
      typeof c.name === 'string' &&
      c.name.length > 0 &&
      c.name.length <= 180 &&
      /^\d{4}-\d{2}-\d{2}$/.test(c.date) &&
      Number.isFinite(Date.parse(c.date)) &&
      (!i || c.date >= a[i - 1].date) &&
      integer(c.rating, 0, row.peak) &&
      (c.rank == null || integer(c.rank, 1, 1e7)) &&
      (c.solved == null || integer(c.solved, 0, 500)) &&
      (c.delta == null || integer(c.delta, -10000, 10000)),
  )
}
export function selectRows(...sources) {
  const selected = {}
  for (const { id, handle } of platforms) {
    const choices = [...sources, snapshot].map((s) => s?.[id]).filter((r) => valid(r, handle))
    selected[id] = choices.sort((a, b) => Date.parse(b.asOf) - Date.parse(a.asOf))[0] || null
  }
  return selected
}
export const baseline = selectRows(snapshot)
export const solvedTotal = (rows) =>
  platforms.every((p) => rows[p.id])
    ? platforms.reduce((sum, p) => sum + rows[p.id].solved, 0).toLocaleString('en-US')
    : null
export function achievementLines(rows) {
  const total = solvedTotal(rows)
  return [
    total
      ? (rows.codeforces?.estimated ? 'About ' : '') + total + ' solved across three profiles'
      : 'Coding profiles',
    ...platforms.map(({ id, name }) => {
      const r = rows[id]
      return r
        ? [
            name,
            r.level,
            (r.estimated ? '≈' : '') + r.solved + ' solved',
            'current ' + r.current,
            'peak ' + r.peak,
          ].join('  ')
        : name + '  Awaiting data'
    }),
  ]
}
