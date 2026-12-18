import { useState, useRef, useEffect } from 'react'
import { profile } from '../../data/profile.js'
import { Modal } from '../../components/Modal.jsx'
import { Fastfetch } from '../../components/Fastfetch.jsx'
import { execute, complete } from './commands.js'

function Prompt({ cwd }) {
  return (
    <b className="shell-prompt">
      {profile.username}@{profile.host}:<span>{cwd}</span>${' '}
    </b>
  )
}
function Output({ entry, ui }) {
  return (
    <div className="entry">
      <div>
        <Prompt cwd={entry.path} />
        {entry.line}
      </div>
      {entry.action === 'fastfetch' ? <Fastfetch /> : <pre>{entry.text}</pre>}
      {entry.links?.map(([label, url]) => {
        if (url === 'resume')
          return (
            <button className="under" key={label} onClick={() => ui.resume(true)}>
              {label}
            </button>
          )
        if (url.startsWith('#'))
          return (
            <button className="under" key={label} onClick={() => ui.navigate(url.slice(1))}>
              {label}
            </button>
          )
        return (
          <a
            key={label}
            href={url}
            target={url.startsWith('https:') ? '_blank' : undefined}
            rel="noopener"
          >
            {label}
          </a>
        )
      })}
    </div>
  )
}
export function Terminal({ ui }) {
  const [cwd, setCwd] = useState('~')
  const [entries, setEntries] = useState([])
  const [history, setHistory] = useState([])
  const [cursor, setCursor] = useState(0)
  const [value, setValue] = useState('')
  const [hints, setHints] = useState([])
  const draft = useRef('')
  const field = useRef(null)
  const screen = useRef(null)
  useEffect(() => {
    screen.current.scrollTop = screen.current.scrollHeight
  }, [entries, hints])
  function submit(line) {
    if (!line.trim()) return
    const next = [...history, line.trim()].slice(-100)
    const output = execute(line, cwd, next, ui.stats)
    if (output.action === 'exit') {
      ui.open(null)
      return
    }
    if (output.action === 'resume') ui.resume()
    if (output.cwd) setCwd(output.cwd)
    setEntries((old) =>
      output.action === 'clear' ? [] : [...old, { ...output, path: cwd, line }].slice(-50),
    )
    setHistory(next)
    setCursor(next.length)
    draft.current = ''
    setValue('')
    setHints([])
    field.current.focus()
  }
  function keys(e) {
    if (e.key === 'Tab' && !e.shiftKey && value && !hints.length) {
      const result = complete(value)
      if (!result.hints.length && result.value === value) return
      e.preventDefault()
      setValue(result.value)
      setHints(result.hints)
    }
    if (e.key === 'Tab' && hints.length) setHints([])
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault()
      if (cursor === history.length) draft.current = value
      const next = Math.min(history.length, Math.max(0, cursor + (e.key === 'ArrowUp' ? -1 : 1)))
      setValue(history[next] ?? draft.current)
      setCursor(next)
      setHints([])
    }
    if (e.ctrlKey && e.key.toLowerCase() === 'l') {
      e.preventDefault()
      submit('clear')
    }
  }
  return (
    <Modal title="Ubuntu / Portfolio terminal" variant="terminal" close={() => ui.open(null)}>
      <div
        className="screen"
        ref={screen}
        onClick={(e) => {
          if (!e.target.closest('a,button') && !window.getSelection()?.toString())
            field.current.focus()
        }}
      >
        <p>
          Welcome to {profile.name}’s portfolio shell. Type <b>help</b> to get started.
        </p>
        <div role="log">
          {entries.map((entry, i) => (
            <Output key={i} entry={entry} ui={ui} />
          ))}
        </div>
        {hints.length > 0 && <p>{hints.join('  ')}</p>}
        <form
          onSubmit={(e) => {
            e.preventDefault()
            submit(value)
          }}
        >
          <label htmlFor="shell-input">
            <Prompt cwd={cwd} />
          </label>
          <input
            ref={field}
            id="shell-input"
            data-initial=""
            aria-label="Terminal command"
            spellCheck={false}
            autoCapitalize="none"
            autoCorrect="off"
            autoComplete="off"
            maxLength={180}
            value={value}
            onChange={(e) => {
              setValue(e.target.value)
              setHints([])
            }}
            onKeyDown={keys}
          />
        </form>
      </div>
      <div className="suggestions">
        {['help', 'fastfetch', 'ls projects', 'git log', 'sudo hire vivek', 'clear'].map((cmd) => (
          <button key={cmd} onClick={() => submit(cmd)}>
            {cmd}
          </button>
        ))}
      </div>
    </Modal>
  )
}
