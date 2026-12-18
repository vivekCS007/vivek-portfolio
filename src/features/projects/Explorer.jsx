import { useState } from 'react'
import { Modal } from '../../components/Modal.jsx'
import { pipelines, transformer, shared, untied } from '../../data/explorers.js'

function Explain({ step }) {
  return (
    <div role="status" className="explanation">
      <h4>{step[1]}</h4>
      <p>{step[2]}</p>
      {step[3] && <code>{step[3]}</code>}
    </div>
  )
}
function Architecture() {
  const [route, setRoute] = useState(0)
  const [index, setIndex] = useState(0)
  const { prompt, steps, fork } = pipelines[route]
  const node = (i) => (
    <button key={i} className="node" aria-pressed={i === index} onClick={() => setIndex(i)}>
      {steps[i][0]}
    </button>
  )
  return (
    <>
      <div className="switches" aria-label="Workflow">
        {pipelines.map((p, i) => (
          <button
            key={p.title}
            aria-pressed={route === i}
            onClick={() => {
              setRoute(i)
              setIndex(0)
            }}
          >
            {p.title}
          </button>
        ))}
      </div>
      <p className="sample">{prompt}</p>
      <div className="flow-layout">
        <div className="pipeline" aria-label="Workflow stages">
          {node(0)}
          {fork && (
            <div className="fork">
              {node(1)}
              {node(2)}
            </div>
          )}
          {steps.map((_, i) => (i >= (fork ? 3 : 1) ? node(i) : null))}
        </div>
        <Explain step={steps[index]} />
      </div>
    </>
  )
}
function Transformer() {
  const [index, setIndex] = useState(0)
  const [tied, setTied] = useState(true)
  return (
    <>
      <div className="flow-layout">
        <div className="pipeline">
          {transformer.map(([name], i) => (
            <button
              className="node"
              aria-pressed={index === i}
              key={name}
              onClick={() => setIndex(i)}
            >
              {name}
            </button>
          ))}
        </div>
        <Explain step={transformer[index]} />
      </div>
      <div className="weights">
        <label>
          <input type="checkbox" checked={tied} onChange={() => setTied(!tied)} />
          Share input and output weights
        </label>
        <output>{(untied - (tied ? shared : 0)).toLocaleString('en-US')} parameters</output>
        <div className="param-bar">
          <i style={{ width: ((untied - shared) / untied) * 100 + '%' }} />
          <i hidden={tied} />
        </div>
        <p>
          {tied ? 'Reusing the token table saves' : 'A separate output table adds'}{' '}
          {shared.toLocaleString('en-US')} parameters (50,257 × 768).
        </p>
      </div>
    </>
  )
}
export function Explorer({ project, close }) {
  const isSearch = project.interactive === 'architecture'
  return (
    <Modal
      title={isSearch ? 'SkillSync AI / Architecture' : 'GPT-2 / Forward pass'}
      variant="explorer"
      close={close}
    >
      <div className="walkthrough">
        {isSearch ? <Architecture /> : <Transformer />}
        <a className="under" href={project.source} target="_blank" rel="noopener">
          {isSearch ? 'Open source code' : 'Open PyTorch notebook'}
        </a>
      </div>
    </Modal>
  )
}
