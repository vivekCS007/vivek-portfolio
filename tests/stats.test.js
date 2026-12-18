import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { platforms } from '../src/data/platforms.js'
import { baseline, selectRows, solvedTotal } from '../src/features/coding/stats.js'
import { execute } from '../src/features/terminal/commands.js'
import {
  parseLeetCode,
  parseCFSolved,
  parseCodeChef,
  loadPlatform,
  publicSolves,
} from '../server/providers.mjs'
import { refresh } from '../server/sync.mjs'
import { refreshFile, readFileStats } from '../server/file-stats.mjs'
import { readFile, writeFile } from 'node:fs/promises'

const now = () => new Date('2026-12-23T08:00:00Z')
const timestamp = now().getTime() / 1000
const increment = async (p, old) => ({ ...old, solved: old.solved + 1 })
test('Offline profiles, histories and terminal use the same numbers', () => {
  assert.equal(solvedTotal(baseline), '2,064')
  assert.deepEqual(
    platforms.map((p) => baseline[p.id].history.length),
    [85, 32, 3],
  )
  const rows = selectRows({
    leetcode: { ...baseline.leetcode, handle: 'someone-else', asOf: now().toISOString() },
    codechef: { ...baseline.codechef, history: [] },
  })
  assert.deepEqual(rows, baseline)
  assert.match(execute('cat achievements.txt', '~', [], rows).text, /2,064/)
})
test('LeetCode counts only attended rated events and uses the All count', () => {
  const profile = {
    data: {
      matchedUser: {
        username: 'lc',
        submitStatsGlobal: {
          acSubmissionNum: [
            { difficulty: 'Easy', count: 3 },
            { difficulty: 'All', count: 34 },
          ],
        },
      },
      userContestRanking: { rating: 1510.9, badge: { name: 'Knight' } },
      userContestRankingHistory: [
        { attended: false },
        {
          attended: true,
          rating: 1510.9,
          ranking: 25,
          problemsSolved: 3,
          contest: { title: 'Weekly', startTime: timestamp },
        },
      ],
    },
  }
  const row = parseLeetCode(profile, 'lc')
  assert.deepEqual(
    [row.solved, row.history.length, row.current, row.history[0].rank],
    [34, 1, 1511, 25],
  )
  assert.throws(() => parseLeetCode(profile, 'wrong'))
})
test('CodeChef reads the provisional rating and JSON only, rejects a missing history', () => {
  const html =
    '<h1>arrancar</h1><div class="rating-number">1676?</div>Highest Rating 1800 <p>Total Problems Solved: 114</p>'
  const row = parseCodeChef(
    html +
      '<script>var all_rating = [{"rating":"1676","end_date":"2026-1-2","name":"Starters"}];</script>',
    'arrancar',
  )
  assert.deepEqual(
    [row.current, row.provisional, row.level, row.peak, row.history[0].date],
    [1676, true, '3-star', 1800, '2026-01-02'],
  )
  assert.throws(() => parseCodeChef(html, 'arrancar'))
})
test('Codeforces uses the exact profile count when accessible', async () => {
  const p = platforms.find((p) => p.id === 'codeforces')
  const html = p.handle + ' <b>505</b> problems solved for all time'
  assert.equal(parseCFSolved(html, p.handle), 505)
  const payload = {
    status: 'OK',
    result: [
      {
        handle: p.handle,
        contestId: 99,
        contestName: 'Next',
        ratingUpdateTimeSeconds: timestamp,
        oldRating: 1333,
        newRating: 1400,
      },
    ],
  }
  const row = await loadPlatform(p, baseline.codeforces, async (url) =>
    url === p.url ? new Response(html) : Response.json(payload),
  )
  assert.deepEqual(
    [row.current, row.level, row.solved, row.history[0].delta],
    [1400, 'Specialist', 505, 67],
  )
})
test('Public submissions never double count a re-solve or add the same increment twice', () => {
  const entry = (index, t = timestamp, verdict = 'OK') => ({
    problem: { contestId: 1, index },
    creationTimeSeconds: t,
    verdict,
  })
  const page = [
    entry('A', timestamp - 1e6),
    entry('A'),
    entry('B'),
    entry('B'),
    entry('C', timestamp, 'WRONG_ANSWER'),
  ]
  const first = publicSolves(page, baseline.codeforces)
  assert.equal(first.solved, 495)
  assert.equal(publicSolves(page, { ...first, estimated: true }).solved, 495)
  assert.equal(publicSolves([...page, entry('C')], { ...first, estimated: true }).solved, 496)
})
test('One platform can add a result while two failed responses retain their previous snapshots', async () => {
  const { rows: before } = await refresh({}, { load: increment, now })
  const warnings = []
  const { updated, rows } = await refresh(before, {
    now: () => new Date('2026-12-24'),
    warn: (m) => warnings.push(m),
    load: async (p, old) => {
      if (p.id === 'leetcode') throw Error('Unavailable')
      if (p.id === 'codechef') return { ...old, history: old.history.slice(1) }
      return {
        ...old,
        current: 1500,
        peak: 1500,
        history: [...old.history, { date: '2026-12-23', name: 'Round', rating: 1500 }],
      }
    },
  })
  assert.deepEqual(updated, ['codeforces'])
  assert.equal(warnings.length, 2)
  assert.deepEqual(rows.leetcode, before.leetcode)
  assert.deepEqual(rows.codechef, before.codechef)
  assert.equal(rows.codeforces.history.length, 33)
  assert.match(execute('cat achievements.txt', '~', [], rows).text, /current 1500/)
})
test('Static publication keeps saved graphs across separate builds and outages', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'portfolio-stats-'))
  const path = join(directory, 'cache', 'coding-stats.json')
  try {
    assert.deepEqual(await readFileStats(path), baseline)
    const { rows, updated } = await refreshFile(path, { load: increment, now })
    assert.equal(updated.length, 3)
    assert.equal(solvedTotal(rows), '2,067')
    assert.deepEqual(JSON.parse(await readFile(path, 'utf8')), rows)
    const fallback = await refreshFile(path, {
      load: async () => {
        throw Error('blocked')
      },
      warn: () => {},
    })
    assert.deepEqual(fallback.updated, [])
    assert.deepEqual(fallback.rows, rows)
    assert.deepEqual(await readFileStats(path), rows)
    await writeFile(path, '{}')
    assert.deepEqual(await readFileStats(path), baseline)
  } finally {
    await rm(directory, { recursive: true, force: true })
  }
})
test('Local tabs share a single refresh and recheck after six hours', async () => {
  const { makeLocalReader } = await import('../server/local.mjs')
  let time = 0,
    calls = 0
  const getRows = makeLocalReader(
    async () => {
      calls++
      return { rows: baseline, updated: platforms.map((p) => p.id) }
    },
    () => time,
  )
  await Promise.all([getRows(), getRows()])
  time = 6 * 3600000 - 1
  await getRows()
  assert.equal(calls, 1)
  time += 1
  assert.deepEqual(await getRows(), baseline)
  assert.equal(calls, 2)
})
