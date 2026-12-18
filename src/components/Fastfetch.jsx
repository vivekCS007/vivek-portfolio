import { setup, profile } from '../data/profile.js'

export function Fastfetch() {
  return (
    <div className="fastfetch">
      <svg role="img" aria-label="Ubuntu" viewBox="0 0 120 120">
        <circle cx="60" cy="60" r="60" fill="#e95420" />
        {[0, 120, 240].map((a) => (
          <g key={a} transform={'rotate(' + a + ' 60 60)'} fill="white">
            <circle cx="19" cy="60" r="8.3" />
            <path
              d="M32.35 45.93A31 31 0 0 1 72.61 31.68"
              fill="none"
              stroke="white"
              strokeWidth="12"
            />
          </g>
        ))}
      </svg>
      <div>
        <strong>
          {profile.username}@{profile.host}
        </strong>
        <dl>
          {setup.map(([key, value]) => (
            <div key={key}>
              <dt>{key}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  )
}
