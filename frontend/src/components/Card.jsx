import { Chevrons } from './Icons.jsx'

export default function Card({ title, action, className = '', children }) {
  return (
    <section className={`rounded-lg border border-line bg-panel/85 p-5 ${className}`}>
      {title && (
        <div className="mb-4 flex items-center gap-3">
          <Chevrons className="size-5 text-accent" />
          <h2 className="display text-xl leading-tight font-semibold whitespace-nowrap lg:text-2xl">{title}</h2>
          <div className="ml-auto text-right text-sm text-muted">{action}</div>
        </div>
      )}
      {children}
    </section>
  )
}
