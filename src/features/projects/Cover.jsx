import { useEffect, useRef } from 'react'
import { Hand } from './Hand.jsx'
import { drawVectors, drawWave } from './draw.js'

function Field({ draw }) {
  const ref = useRef(null)
  useEffect(() => {
    const canvas = ref.current
    const observer = new ResizeObserver(() => draw(canvas))
    observer.observe(canvas)
    return () => observer.disconnect()
  }, [draw])
  return <canvas ref={ref} />
}

function Matrix() {
  return (
    <svg className="matrix" viewBox="0 0 500 320" fill="none" aria-hidden="true">
      {Array.from({ length: 7 }, (_, z) => (
        <g key={z} transform={'translate(' + (47 + 38 * z) + ' ' + (119 - z * 6) + ') skewY(-18)'}>
          <rect
            width="177"
            height="178"
            fill={z === 6 ? '#ff5528' : '#fbfbf8'}
            stroke="#191918"
            strokeWidth="2"
          />
          {Array.from({ length: 9 }, (_, i) => (
            <g key={i} stroke="#161617" strokeOpacity=".55">
              <path d={'M' + (i + 1) * 17.7 + ' 0v178'} />
              <path d={'M0 ' + (i + 1) * 17.8 + 'h177'} />
            </g>
          ))}
          {z === 6 &&
            Array.from({ length: 10 }, (_, i) => (
              <rect
                key={i}
                y={i * 17.8}
                width={(i + 1) * 17.7}
                height="17.8"
                fill="#181818"
                opacity={0.34 + i * 0.064}
              />
            ))}
        </g>
      ))}
    </svg>
  )
}

export function Cover({ project }) {
  let cover
  switch (project.art) {
    case 'sound':
      cover = (
        <>
          <Field draw={drawWave} />
          <span>“{project.title}”</span>
        </>
      )
      break
    case 'vision':
      cover = <Hand />
      break
    case 'model':
      cover = <Matrix />
      break
    case 'vector':
      cover = (
        <>
          <Field draw={drawVectors} />
          <span>{project.title}</span>
        </>
      )
      break
    default:
      cover = <span>{project.title}</span>
  }
  return (
    <div className={'art ' + (project.art || '')} aria-hidden="true">
      {cover}
    </div>
  )
}
