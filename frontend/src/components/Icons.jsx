function Icon({ className = 'size-6', children }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={`shrink-0 ${className}`}>
      {children}
    </svg>
  )
}

export const Chevrons = (props) => (
  <Icon {...props}>
    <path d="M4 4l7 8-7 8M12.5 4l7 8-7 8" strokeWidth="3" strokeLinecap="butt" strokeLinejoin="miter" />
  </Icon>
)

export const Person = (props) => (
  <Icon {...props}>
    <g fill="currentColor" stroke="none">
      <circle cx="12" cy="8" r="4.2" />
      <path d="M3.8 20c.4-4.3 3.6-6.4 8.2-6.4s7.8 2.1 8.2 6.4z" />
    </g>
  </Icon>
)

export const Down = (props) => (
  <Icon {...props}>
    <path d="M5 9l7 7 7-7" strokeWidth="2" />
  </Icon>
)

const Bat = (props) => (
  <Icon {...props}>
    <path d="M22 2l-5.5 5.5" strokeWidth="2.6" />
    <path d="M14.2 6.3l3.5 3.5L6.8 20.7c-1 1-2.6 1-3.5 0s-1-2.5 0-3.5z" fill="currentColor" stroke="none" />
  </Icon>
)

const Ball = (props) => (
  <Icon {...props}>
    <circle cx="12" cy="12" r="10" fill="currentColor" stroke="none" />
    <path d="M15.5 3.2L6.2 19.5M18.2 4.7L8.9 21" stroke="var(--color-panel)" strokeWidth="1.3" />
  </Icon>
)

const Stumps = (props) => (
  <Icon {...props}>
    <path d="M6 7.5V21M12 7.5V21M18 7.5V21" strokeWidth="2.6" />
    <path d="M5 4h6M13 4h6" strokeWidth="2" />
  </Icon>
)

const STAT_ICONS = { bat: Bat, ball: Ball, stumps: Stumps }

export function StatIcon({ name, ...props }) {
  const Shape = STAT_ICONS[name]
  return <Shape {...props} />
}
