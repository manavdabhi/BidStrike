const VARIANTS = {
  primary: 'bg-accent-solid text-white hover:bg-accent',
  secondary: 'border border-ink/80 bg-ground/60 text-ink hover:bg-raised',
  danger: 'border border-bad bg-transparent text-bad hover:bg-bad-tint',
}

const SIZES = {
  md: 'min-h-11 px-5 text-base',
  lg: 'min-h-14 px-7 text-lg',
}

/** Pass `as={Link}` with `to` for a link that looks like a button. */
export default function Button({ as: Tag = 'button', variant = 'primary', size = 'md', className = '', ...props }) {
  const type = Tag === 'button' ? { type: 'button' } : {}
  return (
    <Tag
      {...type}
      className={`inline-flex items-center justify-center rounded-lg font-semibold whitespace-nowrap transition duration-150 active:translate-y-px disabled:opacity-50 ${VARIANTS[variant]} ${SIZES[size]} ${className}`}
      {...props}
    />
  )
}
