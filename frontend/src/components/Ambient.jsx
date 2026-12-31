import { useEffect, useState } from 'react'

const windowSize = () => [window.innerWidth, window.innerHeight]

// Ball flights from the lower left, out past the top right, for any window size.
const arcs = (w, h) => [
  `M ${w * 0.1} ${h} Q ${w * 0.55} ${h * 0.05} ${w * 1.08} ${h * -0.07}`,
  `M ${w * 0.36} ${h} Q ${w * 0.7} ${h * 0.12} ${w * 1.1} ${h * -0.03}`,
  `M ${w * -0.06} ${h * 0.62} Q ${w * 0.3} ${h * 0.02} ${w * 0.78} ${h * -0.06}`,
]

/** The page background: faint ball flights, with a light crossing now and then. */
export default function Ambient() {
  const [[width, height], setSize] = useState(windowSize)

  useEffect(() => {
    const update = () => setSize(windowSize())
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [])

  const paths = arcs(width, height)
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(90%_70%_at_30%_0%,#0a1630,transparent)]" />
      <svg width={width} height={height} fill="none" className="absolute inset-0 stroke-accent/25">
        {paths.map((path) => (
          <path key={path} d={path} />
        ))}
      </svg>
      <div className="ambient-ball" style={{ offsetPath: `path('${paths[1]}')`, '--time': '19s', '--wait': '1s' }} />
      <div className="ambient-ball" style={{ offsetPath: `path('${paths[0]}')`, '--time': '27s', '--wait': '11s' }} />
    </div>
  )
}
