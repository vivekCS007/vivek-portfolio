// Only the owner's configured public profiles are queried. Never evaluate profile scripts.
const day = (epoch) => new Date(epoch * 1000).toISOString().slice(0, 10)
const number = (v) => (v == null || v === '' ? NaN : Number(String(v).replaceAll(',', '').trim()))
const optional = (v) => (number(v) > 0 ? number(v) : null)
function requireData(ok, label) {
  if (!ok) throw new Error('Missing or invalid ' + label)
}
const ordered = (rows) => rows.sort((a, b) => a.date.localeCompare(b.date))
const bodyText = (html) =>
  html
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;|&#160;/gi, ' ')
    .replace(/\s+/g, ' ')
function result(current, level, solved, history, peak = 0) {
  requireData(history.length > 0, 'contest history')
  return {
    current,
    level,
    solved,
    history,
    peak: Math.max(peak, current, ...history.map((c) => c.rating)),
  }
}

export const leetQuery =
  'query Portfolio($username: String!) { matchedUser(username:$username){username submitStatsGlobal{acSubmissionNum{difficulty count}}} userContestRanking(username:$username){rating badge{name}} userContestRankingHistory(username:$username){attended rating ranking problemsSolved contest{title startTime}} }'

export function parseLeetCode(payload, handle) {
  const {
    matchedUser,
    userContestRanking: ranking,
    userContestRankingHistory: entries,
  } = payload.data || {}
  requireData(
    matchedUser?.username?.toLowerCase() === handle.toLowerCase() &&
      ranking &&
      Array.isArray(entries),
    'LeetCode profile',
  )
  const solved = matchedUser.submitStatsGlobal.acSubmissionNum.find(
    (item) => item.difficulty === 'All',
  )?.count
  const history = ordered(
    entries
      .filter((r) => r.attended === true && r.rating > 0)
      .map((r) => ({
        name: r.contest.title,
        date: day(r.contest.startTime),
        rating: Math.round(r.rating),
        rank: optional(r.ranking),
        solved: r.problemsSolved ?? null,
      })),
  )
  history.forEach((r, i) => {
    r.delta = r.rating - (history[i - 1]?.rating ?? 1500)
  })
  return result(Math.round(ranking.rating), ranking.badge?.name || 'Rated', solved, history)
}

const ranks = [
  [3000, 'Legendary Grandmaster'],
  [2600, 'International Grandmaster'],
  [2400, 'Grandmaster'],
  [2300, 'International Master'],
  [2100, 'Master'],
  [1900, 'Candidate Master'],
  [1600, 'Expert'],
  [1400, 'Specialist'],
  [1200, 'Pupil'],
  [0, 'Newbie'],
]
export function parseCodeforces(ratings, solved, handle, prior) {
  requireData(ratings.status === 'OK' && ratings.result?.length, 'Codeforces ratings')
  const history = ordered(
    ratings.result.map((r) => {
      requireData(r.handle?.toLowerCase() === handle.toLowerCase(), 'Codeforces handle')
      const date = day(r.ratingUpdateTimeSeconds)
      const old = prior?.history.find(
        (c) =>
          c.contestId === r.contestId ||
          (!c.contestId &&
            c.rating === r.newRating &&
            Math.abs(Date.parse(c.date) - Date.parse(date)) < 4 * 86400000),
      )
      return {
        contestId: r.contestId,
        name: r.contestName,
        date,
        rating: r.newRating,
        delta: r.newRating - r.oldRating,
        rank: optional(r.rank),
        solved: old?.solved ?? null,
      }
    }),
  )
  const current = history.at(-1).rating
  return result(current, ranks.find(([min]) => current >= min)?.[1], solved, history)
}
export function parseCFSolved(html, handle) {
  const text = bodyText(html)
  requireData(text.toLowerCase().includes(handle.toLowerCase()), 'Codeforces identity')
  const count = number(text.match(/([\d,]+)\s+problems?\s+solved for all time/i)?.[1])
  requireData(count > 0, 'Codeforces solved count')
  return count
}
// Profile totals may include solves missing from the public submissions list.
// Keep a fixed anchor, and count a problem only if its FIRST public AC is newer.
export function publicSolves(submissions, prior) {
  const first = new Map()
  const inContest = new Map()
  for (const row of submissions)
    if (row.verdict === 'OK') {
      const problem = row.problem
      const code = problem.contestId ?? problem.problemsetName ?? row.contestId
      if (code == null || !problem.index) continue
      const key = code + ':' + problem.index
      const time = row.creationTimeSeconds * 1000
      requireData(Number.isFinite(time), 'submission date')
      first.set(key, Math.min(first.get(key) ?? Infinity, time))
      if (row.author?.participantType === 'CONTESTANT') {
        if (!inContest.has(code)) inContest.set(code, new Set())
        inContest.get(code).add(key)
      }
    }
  requireData(first.size > 0, 'Codeforces submissions')
  const anchor =
    prior?.anchor ?? (prior && !prior.estimated ? { at: prior.asOf, total: prior.solved } : null)
  const since = anchor ? Date.parse(anchor.at) : 0
  const added = [...first.values()].filter((t) => t > since).length
  return { solved: (anchor?.total ?? 0) + added, anchor, inContest }
}

function chefDate(item) {
  const raw = item.end_date || item.date || item.getmonthname || item.start_date || ''
  const hit = String(raw).match(/^(\d{4})-(\d{1,2})-(\d{1,2})/)
  if (hit) return [hit[1], hit[2].padStart(2, '0'), hit[3].padStart(2, '0')].join('-')
  const d = new Date(raw)
  requireData(Number.isFinite(d.getTime()), 'CodeChef contest date')
  return d.toISOString().slice(0, 10)
}
export function parseCodeChef(html, handle, prior) {
  const text = bodyText(html)
  requireData(text.toLowerCase().includes(handle.toLowerCase()), 'CodeChef identity')
  const solved = number(text.match(/Total Problems Solved\s*:?\s*([\d,]+)/i)?.[1])
  const peak = number(text.match(/Highest Rating\s*:?\s*([\d,]+)/i)?.[1])
  const raw = html.match(/class\s*=\s*["'][^"']*\brating-number\b[^"']*["'][^>]*>\s*([\d,]+)(\??)/i)
  const current = number(raw?.[1])
  const json = html.match(/\ball_rating\s*=\s*(\[[\s\S]*?\])\s*;?\s*(?:\r?\n|<\/script>|;)/i)?.[1]
  requireData(json && current > 0 && solved > 0, 'CodeChef profile data')
  const entries = JSON.parse(json)
  const history = ordered(
    entries
      .filter((r) => number(r.rating) > 0)
      .map((r) => {
        const date = chefDate(r)
        const old = prior?.history.find((c) => c.date === date)
        return {
          name: r.name || r.contest_name || r.code,
          date,
          rating: number(r.rating),
          rank: optional(r.rank ?? r.ranking),
          solved: old?.solved ?? null,
        }
      }),
  )
  history.forEach((r, i) => {
    r.delta = r.rating - (history[i - 1]?.rating ?? 1000)
  })
  const stars = 1 + [1400, 1600, 1800, 2000, 2200, 2500].filter((min) => current >= min).length
  return {
    ...result(current, stars + '-star', solved, history, peak || 0),
    provisional: raw[2] === '?',
  }
}

async function request(fetcher, url, opts = {}, json = true) {
  const response = await fetcher(url, {
    ...opts,
    headers: { 'User-Agent': 'PortfolioStats/1.0 (public profile refresh)', ...opts.headers },
    signal: AbortSignal.timeout(6200),
  })
  if (!response.ok) throw new Error('Upstream HTTP ' + response.status)
  return json ? response.json() : response.text()
}
const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
export async function loadPlatform(platform, prior, fetcher = fetch, wait = pause) {
  const { id, handle, url } = platform
  if (id === 'leetcode') {
    const payload = await request(fetcher, 'https://leetcode.com/graphql/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Referer: url },
      body: JSON.stringify({ query: leetQuery, variables: { username: handle } }),
    })
    return parseLeetCode(payload, handle)
  }
  if (id === 'codechef') return parseCodeChef(await request(fetcher, url, {}, false), handle, prior)
  if (id !== 'codeforces') throw new Error('Unknown profile')
  const api = (method) =>
    'https://codeforces.com/api/user.' + method + '?handle=' + encodeURIComponent(handle)
  const [ratings, profile] = await Promise.all([
    request(fetcher, api('rating')),
    request(fetcher, url, {}, false)
      .then((html) => parseCFSolved(html, handle))
      .catch(() => null),
  ])
  let solved = profile,
    estimate
  // Codeforces limits API frequency. Ignore a truncated submissions page.
  if (solved === null) {
    await wait(2150)
    const page = await request(fetcher, api('status') + '&from=1&count=10000')
    requireData(
      page.status === 'OK' && Array.isArray(page.result) && page.result.length < 10000,
      'complete Codeforces submissions',
    )
    estimate = publicSolves(page.result, prior)
    solved = estimate.solved
  }
  const data = parseCodeforces(ratings, solved, handle, prior)
  if (estimate) {
    data.anchor = estimate.anchor
    data.estimated = true
    for (const c of data.history) c.solved ??= estimate.inContest.get(c.contestId)?.size ?? null
  }
  return data
}
