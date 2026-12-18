import { useState, useEffect } from 'react'
import { GitHubMark, LinkedInMark } from '../components/SocialMarks.jsx'
import { Mail, Globe, LayoutGrid } from 'lucide-react'
import { profile } from '../data/profile.js'

const clock = new Intl.DateTimeFormat('en-GB', {
  timeZone: profile.timeZone,
  hour: '2-digit',
  minute: '2-digit',
})
function Portrait() {
  const [time, setTime] = useState(() => clock.format(new Date()))
  useEffect(() => {
    const id = setInterval(() => setTime(clock.format(new Date())), 10000)
    return () => clearInterval(id)
  }, [])
  function move(e) {
    if (e.pointerType !== 'mouse' || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const box = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--x', (100 * (e.clientX - box.left)) / box.width + '%')
    e.currentTarget.style.setProperty('--y', (100 * (e.clientY - box.top)) / box.height + '%')
  }
  return (
    <figure className="portrait">
      <div className="plate" onPointerMove={move}>
        <div className="disc" />
        <img src={profile.photo} width="495" height="429" fetchPriority="high" alt={profile.name} />
        <div className="ink" />
        <div className="halftone" />
        <i />
        <i />
        <i />
        <i />
      </div>
      <figcaption>
        <Globe size={16} />
        {profile.city}
        <span className="clock">
          {time} {profile.zoneLabel}
        </span>
      </figcaption>
    </figure>
  )
}
export function Hero() {
  const [first, ...last] = profile.name.split(' ')
  return (
    <section id="home" tabIndex={-1} className="hero" aria-labelledby="name">
      <div className="intro">
        <p className="role mono">
          <b aria-hidden="true">//</b>
          {profile.role}
        </p>
        <h1 id="name">
          {first}
          <br />
          {last.join(' ')}
          <span>.</span>
        </h1>
        <p className="bio">
          {profile.intro} <strong>{profile.school}</strong>.
        </p>
        <div className="actions">
          <a className="primary pill" href="#projects">
            <LayoutGrid className="ic" />
            View projects
          </a>
          <div className="social">
            <a
              className="icon-btn"
              href={profile.github}
              aria-label="GitHub"
              target="_blank"
              rel="noopener"
            >
              <GitHubMark />
            </a>
            <a
              className="icon-btn"
              href={profile.linkedin}
              aria-label="LinkedIn"
              target="_blank"
              rel="noopener"
            >
              <LinkedInMark />
            </a>
            <a className="icon-btn" href={'mailto:' + profile.email} aria-label="Email Vivek">
              <Mail className="ic" />
            </a>
          </div>
        </div>
      </div>
      <Portrait />
    </section>
  )
}
