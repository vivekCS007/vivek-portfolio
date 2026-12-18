import { Github, Network, Boxes, Globe } from 'lucide-react'
import { projects, moreProjects } from '../data/projects.js'
import { profile } from '../data/profile.js'
import { Cover } from '../features/projects/Cover.jsx'

function Project({ project: p, open }) {
  return (
    <article id={p.id} className="project" tabIndex={-1}>
      <Cover project={p} />
      <div className="story">
        <p className="mono">{p.category}</p>
        <h3>{p.title}</h3>
        <p>{p.description}</p>
        <p className="stack">{p.tech.join(' · ')}</p>
        {p.details?.length > 0 && (
          <details>
            <summary>How I built it</summary>
            {p.details.map((line) => (
              <p key={line}>{line}</p>
            ))}
          </details>
        )}
        <div className="links">
          {p.action && (
            <button className="pill demo" onClick={() => open(p.interactive)}>
              {p.interactive === 'architecture' ? <Network size={17} /> : <Boxes size={17} />}
              {p.action}
            </button>
          )}
          {p.live && (
            <a className="text-link" target="_blank" rel="noopener" href={p.live}>
              <Globe size={18} />
              Live site
            </a>
          )}
          <a
            className="text-link"
            target="_blank"
            rel="noopener"
            aria-label={p.title + ' source code'}
            href={p.source}
          >
            <Github size={18} />
            {p.sourceLabel || 'Source code'}
          </a>
        </div>
      </div>
    </article>
  )
}
export function Projects({ open }) {
  return (
    <section id="projects" tabIndex={-1} className="block">
      <div className="section-head">
        <h2>
          Selected projects<span>.</span>
        </h2>
        <a
          className="text-link"
          target="_blank"
          rel="noopener"
          href={profile.github + '?tab=repositories'}
        >
          <Github size={19} />
          All repositories
        </a>
      </div>
      {projects.map((project) => (
        <Project key={project.id} project={project} open={open} />
      ))}
      {moreProjects.length > 0 && (
        <div className="additional">
          <h3 className="mono">More projects</h3>
          {moreProjects.map((p) => (
            <article key={p.id} id={p.id} tabIndex={-1}>
              <h4>{p.title}</h4>
              <p>{p.description}</p>
              <a
                className="text-link"
                target="_blank"
                rel="noopener"
                href={p.source}
                aria-label={p.title + ' source code'}
              >
                <Github size={18} />
                Source code
              </a>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}
