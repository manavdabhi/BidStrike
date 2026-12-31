import { useLayoutEffect, useRef } from 'react'
import { formatRupees } from '../lib/format.js'
import { reducedMotion } from '../lib/motion.js'

const COUNT_MS = 750

/** An amount that counts to its new value when it changes. */
export default function Money({ value, delay = 0, className }) {
  const element = useRef(null)
  const shown = useRef(value)

  useLayoutEffect(() => {
    const from = shown.current
    if (from === value) return
    if (reducedMotion()) {
      shown.current = value
      return
    }
    const start = performance.now() + delay
    let frame
    const tick = (now) => {
      const time = Math.min(Math.max((now - start) / COUNT_MS, 0), 1)
      shown.current = Math.round(from + (value - from) * (1 - (1 - time) ** 3))
      element.current.textContent = formatRupees(shown.current)
      if (time < 1) frame = requestAnimationFrame(tick)
    }
    tick(performance.now())
    return () => cancelAnimationFrame(frame)
  }, [value, delay])

  return (
    <span ref={element} className={className}>
      {formatRupees(value)}
    </span>
  )
}
