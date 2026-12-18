import { useEffect, useRef, useState } from 'react'
import { FileText, Sun, Moon, Menu, X, SquareTerminal, Search } from 'lucide-react'
import { navigation, profile } from '../data/profile.js'

export function Header({ ui }) {
  const [menu, setMenu] = useState(false)
  const [active, setActive] = useState('home')
  const menuBtn = useRef(null)
  const header = useRef(null)
  useEffect(() => {
    function scroll() {
      const bottom = scrollY + innerHeight >= document.documentElement.scrollHeight - 3
      const visible = navigation.filter(
        ([id]) => document.getElementById(id)?.getBoundingClientRect().top <= innerHeight * 0.34,
      )
      setActive(bottom ? 'contact' : visible.at(-1)?.[0] || 'home')
    }
    scroll()
    window.addEventListener('scroll', scroll, { passive: true })
    window.addEventListener('resize', scroll)
    return () => {
      window.removeEventListener('scroll', scroll)
      window.removeEventListener('resize', scroll)
    }
  }, [])
  useEffect(() => {
    if (!menu) return
    const dismiss = (e) => {
      if (!header.current?.contains(e.target)) setMenu(false)
    }
    const escape = (e) => {
      if (e.key === 'Escape') {
        setMenu(false)
        menuBtn.current.focus()
      }
    }
    document.addEventListener('pointerdown', dismiss)
    document.addEventListener('focusin', dismiss)
    document.addEventListener('keydown', escape)
    header.current.querySelector('nav a').focus()
    return () => {
      document.removeEventListener('pointerdown', dismiss)
      document.removeEventListener('focusin', dismiss)
      document.removeEventListener('keydown', escape)
    }
  }, [menu])
  function launch(name) {
    setMenu(false)
    ui.open(name)
  }
  return (
    <header ref={header}>
      <div className="wrap top">
        <a
          href="#home"
          className="brand"
          aria-label={profile.name + ' home'}
          onClick={() => setMenu(false)}
        >
          <svg viewBox="0 0 82 40" aria-hidden="true">
            <path
              fill="currentColor"
              d="M0 2h12l6 23L32 2h13L22 38H10zM45 2h28l-6 10H48l-2 3h13q10 0 6 9l-5 8q-3 6-11 6H27l6-10h18l2-4H41q-11 0-6-8z"
            />
            <circle cx="75" cy="32" r="6" fill="var(--accent)" />
          </svg>
        </a>
        <nav id="navigation" className={menu ? 'open' : ''} aria-label="Main">
          {navigation.map(([id, text]) => (
            <a
              key={id}
              href={'#' + id}
              aria-current={active === id ? 'location' : undefined}
              onClick={() => setMenu(false)}
            >
              {text}
            </a>
          ))}
          <button className="mobile-search" onClick={() => launch('palette')}>
            <Search size={18} />
            Command palette
          </button>
        </nav>
        <div className="tools">
          <button
            className="quick icon-btn"
            onClick={() => launch('palette')}
            title="Command palette (Ctrl or ⌘ + K)"
            aria-label="Command palette"
            aria-keyshortcuts="Control+k Meta+k"
          >
            <Search size={20} />
          </button>
          <button
            className="icon-btn shell-btn"
            onClick={() => launch('terminal')}
            title="Ubuntu terminal (backtick)"
            aria-label="Open terminal"
          >
            <SquareTerminal size={21} />
            <span>Terminal</span>
          </button>
          <button
            className="icon-btn theme"
            aria-label={ui.dark ? 'Switch to light theme' : 'Switch to dark theme'}
            onClick={ui.toggle}
          >
            {ui.dark ? <Sun size={22} /> : <Moon size={21} />}
          </button>
          <a
            className="resume pill"
            href={profile.resume}
            target="_blank"
            rel="noopener"
            download={profile.resume.startsWith('data:') ? 'Vivek-Sharma-Resume.pdf' : undefined}
          >
            <FileText size={17} />
            Resume
          </a>
          <button
            ref={menuBtn}
            className="menu icon-btn"
            aria-controls="navigation"
            aria-expanded={menu}
            aria-label={menu ? 'Close navigation' : 'Open navigation'}
            onClick={() => setMenu((v) => !v)}
          >
            {menu ? <X /> : <Menu />}
          </button>
        </div>
      </div>
    </header>
  )
}
