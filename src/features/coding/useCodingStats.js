import { useEffect, useState } from 'react'
import { selectRows, baseline } from './stats.js'
const cacheKey = 'coding-stats-v1'
const checkPeriod = 15 * 60 * 1000
function initial() {
  try {
    return selectRows(window.__PORTFOLIO_SNAPSHOT__, JSON.parse(localStorage.getItem(cacheKey)))
  } catch {
    return selectRows(window.__PORTFOLIO_SNAPSHOT__, baseline)
  }
}
export function useCodingStats() {
  const [rows, setRows] = useState(initial)
  useEffect(() => {
    if (!['http:', 'https:'].includes(location.protocol)) return
    let active = true,
      loading = false,
      lastCheck = 0
    const controller = new AbortController()
    async function check() {
      if (loading || document.hidden || Date.now() - lastCheck < checkPeriod) return
      loading = true
      lastCheck = Date.now()
      try {
        const response = await fetch('./coding-stats.json', {
          cache: 'no-cache',
          signal: AbortSignal.any([controller.signal, AbortSignal.timeout(23000)]),
          headers: { Accept: 'application/json' },
        })
        if (!response.ok || !response.headers.get('content-type')?.includes('application/json'))
          return
        const next = await response.json()
        if (active) setRows((previous) => selectRows(next, previous))
      } catch {
        /* Keep the last good data. The date on the page always belongs to that data. */
      } finally {
        loading = false
      }
    }
    const id = setInterval(check, 60000)
    document.addEventListener('visibilitychange', check)
    check()
    return () => {
      active = false
      controller.abort()
      clearInterval(id)
      document.removeEventListener('visibilitychange', check)
    }
  }, [])
  useEffect(() => {
    try {
      localStorage.setItem(cacheKey, JSON.stringify(rows))
    } catch {}
  }, [rows])
  return rows
}
