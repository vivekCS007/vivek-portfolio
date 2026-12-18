import { useState } from 'react'
import { platforms } from '../../data/platforms.js'

function formatDate(date) {
  return new Date(date).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  })
}
function checked(row) {
  if (row.asOf.length === 10) return 'Snapshot · ' + formatDate(row.asOf)
  const time = new Date(row.asOf).toLocaleString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Asia/Kolkata',
  })
  return 'Last synced · ' + time + ' IST'
}
export function RatingHistory({ rows }) {
  const [id, select] = useState('codeforces')
  const platform = platforms.find((p) => p.id === id)
  const row = rows[id]
  return (
    <div className="rating-history">
      <div className="section-head">
        <h3>Rating history</h3>
        <div className="switches graph-switch" role="group" aria-label="Rating platform">
          {platforms.map((p) => (
            <button key={p.id} aria-pressed={p.id === id} onClick={() => select(p.id)}>
              {p.name}
            </button>
          ))}
        </div>
      </div>
      {row ? (
        <>
          <Chart key={id} platform={platform} contests={row.history} />
          <div className="sync-meta">
            <a className="under" href={platform.historyUrl} target="_blank" rel="noopener">
              {row.history.length} contests on {platform.name}
            </a>
            <span>{checked(row)}</span>
          </div>
        </>
      ) : (
        <p>
          Waiting for the first successful refresh.{' '}
          <a className="under" href={platform.url}>
            View {platform.name} profile
          </a>
        </p>
      )}
    </div>
  )
}
function Chart({ platform, contests }) {
  const peak = contests.reduce(
    (best, item, i) => (item.rating > contests[best].rating ? i : best),
    0,
  )
  const chartTop = Math.max(400, Math.ceil(contests[peak].rating / 200) * 200)
  const x = (i) => (contests.length === 1 ? 400 : 12 + (i * 776) / (contests.length - 1))
  const y = (rating) => 208 - (rating / chartTop) * 194
  const points = contests.map((c, i) => x(i) + ',' + y(c.rating)).join(' ')
  const [chosen, set] = useState(null)
  const index = chosen === null ? contests.length - 1 : Math.min(chosen, contests.length - 1)
  const c = contests[index]
  function inspect(event) {
    const bounds = event.currentTarget.getBoundingClientRect()
    const ratio = ((800 * (event.clientX - bounds.left)) / bounds.width - 12) / 776
    set(Math.max(0, Math.min(contests.length - 1, Math.round(ratio * (contests.length - 1)))))
  }
  return (
    <>
      <div className="chart-block">
        <div>
          <div className="plot">
            <div className="chart" onPointerMove={inspect} onPointerDown={inspect}>
              {[0.25, 0.5, 0.75, 1].map((f) => (
                <small className="y-label" key={f} style={{ top: y(f * chartTop) / 2.2 + '%' }}>
                  {Math.round(f * chartTop)}
                </small>
              ))}
              <svg
                viewBox="0 0 800 220"
                role="img"
                aria-label={
                  'Rating by contest, from ' +
                  contests[0].rating +
                  ' to ' +
                  contests.at(-1).rating +
                  ', peak ' +
                  contests[peak].rating
                }
                preserveAspectRatio="none"
              >
                {[0.25, 0.5, 0.75, 1].map((f) => (
                  <path
                    key={f}
                    d={'M0 ' + y(f * chartTop) + 'H800'}
                    stroke="var(--line)"
                    strokeDasharray="5 5"
                  />
                ))}
                <polygon
                  points={'12,208 ' + points + ' 788,208'}
                  fill="var(--accent)"
                  opacity=".095"
                />
                <polyline
                  points={points}
                  fill="none"
                  stroke="var(--active)"
                  strokeWidth="2.5"
                  vectorEffect="non-scaling-stroke"
                  strokeLinejoin="round"
                />
                <path d={'M' + x(index) + ' 0V208'} stroke="currentColor" strokeDasharray="4 4" />
              </svg>
              {contests.map((r, i) => (
                <i
                  key={r.date + r.name + i}
                  className={i === index ? 'selected' : ''}
                  style={{ left: x(i) / 8 + '%', top: y(r.rating) / 2.2 + '%' }}
                />
              ))}
            </div>
            <input
              type="range"
              min="0"
              max={contests.length - 1}
              value={index}
              onChange={(e) => set(+e.target.value)}
              aria-label={'Inspect ' + platform.name + ' contest'}
              aria-valuetext={c.name + ', rating ' + c.rating}
            />
            <div className="axis">
              <small>{formatDate(contests[0].date)}</small>
              <small>{formatDate(contests.at(-1).date)}</small>
            </div>
          </div>
        </div>
        <div className="reading" aria-live="polite">
          <small>{formatDate(c.date)}</small>
          <p>{c.name}</p>
          <strong>{c.rating}</strong>{' '}
          {c.delta != null && (
            <code>
              {c.delta > 0 ? '+' : ''}
              {c.delta}
            </code>
          )}
          <p>
            {[
              c.rank ? 'Rank ' + c.rank.toLocaleString('en-US') : null,
              c.solved != null ? c.solved + ' solved' : null,
            ]
              .filter(Boolean)
              .join(' · ')}
          </p>
          <div className="chart-actions">
            <button className="under" onClick={() => set(peak)} disabled={index === peak}>
              {index === peak ? 'Peak rating' : 'Show peak'}
            </button>
            {peak !== contests.length - 1 && (
              <button
                className="under"
                onClick={() => set(contests.length - 1)}
                disabled={index === contests.length - 1}
              >
                Latest
              </button>
            )}
          </div>
        </div>
      </div>
    </>
  )
}
