import { useCodingStats } from './features/coding/useCodingStats.js'
import { usePortfolio } from './hooks/usePortfolio.js'
import { Header } from './components/Header.jsx'
import { Hero } from './sections/Hero.jsx'
import { Projects } from './sections/Projects.jsx'
import { About, Setup, Contact } from './sections/Profile.jsx'
import { Coding } from './sections/Coding.jsx'
import { Palette } from './features/palette/Palette.jsx'
import { Terminal } from './features/terminal/Terminal.jsx'
import { Explorer } from './features/projects/Explorer.jsx'
import { projects } from './data/projects.js'

export default function App() {
  const ui = { ...usePortfolio(), stats: useCodingStats() }
  const explorer = projects.find((p) => p.interactive && p.interactive === ui.panel)
  return (
    <>
      <a href="#main" className="skip">
        Skip to content
      </a>
      <Header ui={ui} />
      <main id="main" className="wrap">
        <Hero />
        <Projects open={ui.open} />
        <About />
        <Coding rows={ui.stats} />
        <Setup open={ui.open} />
      </main>
      <Contact ui={ui} />
      <div role="status" className="notice">
        {ui.notice}
      </div>
      {ui.panel === 'palette' && <Palette ui={ui} />}
      {ui.panel === 'terminal' && <Terminal ui={ui} />}
      {explorer && <Explorer key={explorer.id} project={explorer} close={() => ui.open(null)} />}
    </>
  )
}
