export default function PageHeader({ title, badge, children }) {
  return (
    <header className="mb-6 animate-rise">
      <title>{`${title} | BidStrike`}</title>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pb-1">
        <h1 className="display text-3xl leading-tight text-balance lg:text-4xl">{title}</h1>
        {badge}
      </div>
      {children && <p className="max-w-prose text-muted">{children}</p>}
    </header>
  )
}
