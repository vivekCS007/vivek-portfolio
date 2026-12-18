import { coding } from '../data/profile.js'
import { platforms } from '../data/platforms.js'
import { RatingHistory } from '../features/coding/RatingHistory.jsx'
import { solvedTotal } from '../features/coding/stats.js'
import '../features/coding/coding.css'

export function Coding({ rows }) {
  const estimated = rows.codeforces?.estimated
  const total = solvedTotal(rows)
  return (
    <section id="coding" className="block" tabIndex={-1}>
      <h2>
        Competitive coding<span>.</span>
      </h2>
      <div className="summary-grid">
        <div className="solved">
          <strong>
            {total ?? '—'}
            <span>.</span>
          </strong>
          <p>{estimated ? 'Estimated solves' : 'Problems solved'} across these three profiles</p>
        </div>
        <table className="stats-table" aria-label="Coding profiles and ratings">
          <thead>
            <tr>
              <th>Platform</th>
              <th>Solved</th>
              <th>Current</th>
              <th>Peak</th>
            </tr>
          </thead>
          <tbody>
            {platforms.map((p) => {
              const data = rows[p.id]
              return (
                <tr key={p.id}>
                  <th scope="row">
                    <a href={p.url} target="_blank" rel="noopener" className="under">
                      {p.name}
                    </a>
                    <small>
                      {data?.level || 'Pending'}
                      {data?.provisional ? ' · provisional' : ''}
                    </small>
                  </th>
                  <td>
                    {data?.estimated ? '≈' : ''}
                    {data?.solved.toLocaleString('en-US') ?? '—'}
                  </td>
                  <td>{data?.current ?? '—'}</td>
                  <td>{data?.peak ?? '—'}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      {estimated && (
        <p className="sync-note">
          ≈ Codeforces uses the last verified total plus new public solves while its profile count
          is unavailable.
        </p>
      )}
      <RatingHistory rows={rows} />
      <p className="result">{coding.journey}</p>
      <p className="result">
        <strong>{coding.awards.at(-1)}</strong>
      </p>
    </section>
  )
}
