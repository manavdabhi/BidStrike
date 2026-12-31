import { useLayoutEffect, useRef } from 'react'

export const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** How long the ball of light takes to reach a team. Budgets start to drop when it lands. */
export const FLIGHT_MS = 620

/** Sends a ball of light along a low arc from one element to another. */
export function flyBall(from, to, colour) {
  if (!from || !to || reducedMotion()) return
  const a = from.getBoundingClientRect()
  const b = to.getBoundingClientRect()
  const x1 = a.left + a.width / 2
  const y1 = a.top + a.height / 2
  const x2 = b.left + Math.min(b.width / 2, 90)
  const y2 = Math.min(b.top + b.height / 2, window.innerHeight + 40)
  const lift = Math.min(y1, y2) - 60 - Math.abs(x2 - x1) * 0.16

  const ball = document.createElement('div')
  ball.className = 'flight-ball'
  ball.style.setProperty('--ball', colour)
  ball.style.offsetPath = `path('M ${x1} ${y1} Q ${(x1 + x2) / 2} ${lift} ${x2} ${y2}')`
  document.body.append(ball)
  const flight = ball.animate(
    [
      { offsetDistance: '0%', opacity: 0 },
      { opacity: 1, offset: 0.12 },
      { offsetDistance: '100%', opacity: 1 },
    ],
    { duration: FLIGHT_MS, easing: 'cubic-bezier(.45,.05,.75,.6)' },
  )
  flight.finished.catch(() => {}).then(() => ball.remove())
}

/** When a list changes, its rows slide to their new places. Rows need a data-key. */
export function useSlidingRows() {
  const list = useRef(null)
  const places = useRef(new Map())

  useLayoutEffect(() => {
    const before = places.current
    const rows = [...(list.current?.children ?? [])]
    places.current = new Map(rows.map((row) => [row.dataset.key, row.offsetTop]))
    if (before.size === 0 || reducedMotion()) return
    for (const row of rows) {
      const old = before.get(row.dataset.key)
      const moved = old === undefined ? 28 : old - row.offsetTop
      if (moved === 0) continue
      row.animate(
        [{ transform: `translateY(${moved}px)`, opacity: old === undefined ? 0 : 1 }, { transform: 'none', opacity: 1 }],
        { duration: 520, easing: 'cubic-bezier(.2,.8,.2,1)' },
      )
    }
  })

  return list
}
