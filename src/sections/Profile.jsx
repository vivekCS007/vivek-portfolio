import { Copy, SquareTerminal, Search } from 'lucide-react'
import { profile, education } from '../data/profile.js'
import { Fastfetch } from '../components/Fastfetch.jsx'
export function About() {
  return (
    <section id="about" tabIndex={-1} className="block">
      <h2>
        About me<span>.</span>
      </h2>
      <div className="split">
        <div className="about-copy">
          {profile.about.map((p) => (
            <p key={p}>{p}</p>
          ))}
        </div>
        <div className="education">
          <h3 className="mono">Education</h3>
          {education.map((d) => (
            <div key={d.title}>
              <h4>{d.title}</h4>
              <p>{d.school}</p>
              <small>
                {d.years} <em>/</em> {d.score}
              </small>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
export function Setup({ open }) {
  return (
    <section id="setup" tabIndex={-1} className="block">
      <h2>
        My Ubuntu setup<span>.</span>
      </h2>
      <div className="setup-layout">
        <div className="about-copy">
          <p>
            I use Ubuntu for development. On Resume Analyser, I packaged the system libraries for
            PDF processing in a{' '}
            <a
              target="_blank"
              rel="noopener"
              href={profile.github + '/Resume-Analyser/blob/main/Dockerfile'}
            >
              Dockerfile
            </a>{' '}
            and set up{' '}
            <a
              target="_blank"
              rel="noopener"
              href={profile.github + '/Resume-Analyser/blob/main/.github/workflows/main.yml'}
            >
              GitHub Actions
            </a>{' '}
            to run Flake8 on Ubuntu.
          </p>
          <p>
            Explore this site with a simulated shell. Press the backtick key <kbd>&#96;</kbd> to
            open it and try <code>ls projects</code> or <code>git log</code>.
          </p>
          <div className="setup-buttons">
            <button className="pill primary" onClick={() => open('terminal')}>
              <SquareTerminal size={19} />
              Open terminal
            </button>
            <button className="text-link" onClick={() => open('palette')}>
              <Search size={17} />
              Commands <kbd>Ctrl K</kbd>
            </button>
          </div>
        </div>
        <div className="setup-screen">
          <div className="prompt">
            <span>$</span> fastfetch
          </div>
          <Fastfetch />
        </div>
      </div>
    </section>
  )
}
export function Contact({ ui }) {
  return (
    <footer id="contact" tabIndex={-1}>
      <div className="wrap">
        <h2>
          Get in touch<span>.</span>
        </h2>
        <p>For software roles, project questions or collaborations, email me.</p>
        <div className="email">
          <a href={'mailto:' + profile.email}>{profile.email}</a>
          <button className="icon-btn" aria-label="Copy email address" onClick={ui.copyEmail}>
            <Copy size={21} />
          </button>
        </div>
        {ui.emailFallback && (
          <label>
            Copy email manually{' '}
            <input readOnly value={profile.email} onFocus={(e) => e.target.select()} />
          </label>
        )}
        <div className="foot">
          <button className="prompt" onClick={() => ui.open('terminal')} title="Open terminal">
            <span>
              {profile.username}@{profile.host}:~$
            </span>{' '}
            exit
          </button>
          <a href={profile.github} target="_blank" rel="noopener">
            GitHub
          </a>
          <a href={profile.linkedin} target="_blank" rel="noopener">
            LinkedIn
          </a>
          <a href="#home">Back to top</a>
        </div>
      </div>
    </footer>
  )
}
