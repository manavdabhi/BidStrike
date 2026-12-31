import { useId } from 'react'
import { Down } from './Icons.jsx'

const CONTROL =
  'min-h-11 w-full rounded-lg border bg-ground/70 px-4 text-base text-ink transition-colors placeholder:text-muted hover:border-accent disabled:opacity-60 disabled:hover:border-field'

function Field({ label, hint, error, children }) {
  const id = useId()
  const note = error || hint
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block font-medium">
        {label}
      </label>
      {children({
        id,
        'aria-invalid': error ? true : undefined,
        'aria-describedby': note ? `${id}-note` : undefined,
        className: `${CONTROL} ${error ? 'border-bad' : 'border-field'}`,
      })}
      {note && (
        <p id={`${id}-note`} className={`mt-1.5 text-sm ${error ? 'text-bad' : 'text-muted'}`}>
          {note}
        </p>
      )}
    </div>
  )
}

/** `prefix` is a short mark inside the field, such as ₹. */
export function TextField({ label, hint, error, prefix, ...props }) {
  return (
    <Field label={label} hint={hint} error={error}>
      {({ className, ...control }) => (
        <div className="relative">
          {prefix && (
            <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 left-4 grid place-items-center text-lg font-semibold">
              {prefix}
            </span>
          )}
          <input type="text" {...control} className={`${className} ${prefix ? 'pl-11' : ''}`} {...props} />
        </div>
      )}
    </Field>
  )
}

/** Pass `options` as an object of value → label, such as PLAYER_TYPES, or <option>s as children. */
export function SelectField({ label, hint, error, options = {}, placeholder, children, ...props }) {
  return (
    <Field label={label} hint={hint} error={error}>
      {({ className, ...control }) => (
        <div className="relative">
          <select {...control} className={`${className} appearance-none truncate pr-11`} {...props}>
            {placeholder && <option value="">{placeholder}</option>}
            {Object.entries(options).map(([value, text]) => (
              <option key={value} value={value}>
                {text}
              </option>
            ))}
            {children}
          </select>
          <Down className="pointer-events-none absolute top-1/2 right-3.5 size-5 -translate-y-1/2" />
        </div>
      )}
    </Field>
  )
}
