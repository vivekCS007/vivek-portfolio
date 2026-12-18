import { platforms } from '../../data/platforms.js'
import { useEffect, useRef, useState } from 'react'
import { Search, CornerDownLeft } from 'lucide-react'
import { navigation, profile } from '../../data/profile.js'
import { allProjects, projects } from '../../data/projects.js'
import { Modal } from '../../components/Modal.jsx'

export function Palette({ ui }) {
  const [query, setQuery] = useState('')
  const [index, setIndex] = useState(0)
  const list = useRef(null)
  const commands = [
    ['Open Ubuntu terminal', 'Tool', () => ui.open('terminal')],
    ['Switch to ' + (ui.dark ? 'light' : 'dark') + ' theme', 'Tool', ui.toggle],
    ['Download resume PDF', 'File', () => ui.resume(true)],
    ['Copy email address', 'Contact', ui.copyEmail],
    ...navigation.map(([id, label]) => [label, 'Section', () => ui.navigate(id)]),
    ...allProjects.map((p) => [p.title, 'Project', () => ui.navigate(p.id)]),
    ...projects
      .filter((p) => p.interactive)
      .map((p) => [p.title + ' · ' + p.action, 'Walkthrough', () => ui.open(p.interactive)]),
    ['GitHub', 'Profile', profile.github],
    ['LinkedIn', 'Profile', profile.linkedin],
    ...platforms.map(({ name, url }) => [name, 'Coding profile', url]),
  ]
  const normalize = (s) =>
    s
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
  const results = commands.filter(([label, category]) =>
    normalize(label + ' ' + category).includes(normalize(query.trim())),
  )
  function run(command) {
    if (!command) return
    ui.open(null)
    if (typeof command[2] === 'string') window.open(command[2], '_blank', 'noopener,noreferrer')
    else command[2]()
  }
  function keys(e) {
    if (e.key === 'Enter') {
      e.preventDefault()
      run(results[index])
      return
    }
    if (!results.length || !['ArrowDown', 'ArrowUp'].includes(e.key)) return
    e.preventDefault()
    setIndex((index + (e.key === 'ArrowDown' ? 1 : -1) + results.length) % results.length)
  }
  useEffect(() => {
    list.current.children[index]?.scrollIntoView({ block: 'nearest' })
  }, [index, query])
  return (
    <Modal title="Command palette" variant="palette" close={() => ui.open(null)}>
      <label className="search-box">
        <Search size={20} />
        <input
          data-initial=""
          placeholder="Search projects, pages or actions"
          aria-label="Search commands"
          autoComplete="off"
          role="combobox"
          aria-expanded="true"
          aria-controls="options"
          aria-activedescendant={results.length ? 'opt-' + index : undefined}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value)
            setIndex(0)
          }}
          onKeyDown={keys}
        />
      </label>
      <div id="options" ref={list} role="listbox" aria-label="Commands">
        {results.map((item, i) => (
          <button
            type="button"
            tabIndex={-1}
            role="option"
            aria-selected={index === i}
            id={'opt-' + i}
            key={item[0]}
            onMouseMove={() => setIndex(i)}
            onClick={() => run(item)}
          >
            {item[0]}
            <small>{item[1]}</small>
          </button>
        ))}
      </div>
      {!results.length && <p role="status">No results. Try “terminal” or “resume”.</p>}
      <div className="key-hints">
        <CornerDownLeft size={15} /> Enter to select <kbd>Esc</kbd> Close
      </div>
    </Modal>
  )
}
