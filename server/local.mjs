import { refreshFile, readFileStats } from './file-stats.mjs'
import { platforms } from '../src/data/platforms.js'

// One shared refresh across tabs. Never expose an upstream proxy in production.
export function makeLocalReader(load = refreshFile, clock = Date.now) {
  let cached,
    expires = 0
  return function read() {
    if (!cached || clock() >= expires) {
      expires = Infinity
      cached = load()
        .then(({ rows, updated }) => {
          const complete = updated.length === platforms.length
          expires = clock() + (complete ? 360 : 10) * 60_000
          return rows
        })
        .catch((error) => {
          console.warn('Stats unavailable:', error.message)
          expires = clock() + 10 * 60_000
          return readFileStats()
        })
    }
    return cached
  }
}
export const localStats = {
  name: 'coding-stats-local',
  configureServer(server) {
    const getRows = makeLocalReader()
    server.middlewares.use('/coding-stats.json', async (req, res, next) => {
      if (req.method !== 'GET') {
        res.statusCode = 405
        res.end()
        return
      }
      try {
        const rows = await getRows()
        res.setHeader('Content-Type', 'application/json')
        res.setHeader('Cache-Control', 'no-store')
        res.end(JSON.stringify(rows))
      } catch (error) {
        next(error)
      }
    })
  },
}
