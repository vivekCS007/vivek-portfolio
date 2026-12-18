import { contests } from './contests.js'
import { histories } from './verified-history.js'
const unpack = (rows) =>
  rows.map(([date, name, rating, delta, rank, solved]) => ({
    date,
    name,
    rating,
    delta,
    rank,
    solved,
  }))
// Public profile readings. Automatic refresh keeps this offline seed separate.
export const snapshot = {
  leetcode: {
    handle: 'vivek_sharma_007',
    current: 2278,
    peak: 2278,
    level: 'Guardian',
    solved: 1456,
    history: unpack(histories.leetcode),
  },
  codeforces: {
    handle: 'KyokaSuiGetsu',
    current: 1333,
    peak: 1446,
    level: 'Pupil',
    solved: 494,
    history: contests,
  },
  codechef: {
    handle: 'arrancar',
    current: 1676,
    peak: 1676,
    level: '3-star',
    solved: 114,
    history: unpack(histories.codechef),
    provisional: true,
  },
}
for (const data of Object.values(snapshot)) data.asOf = '2026-12-18'
