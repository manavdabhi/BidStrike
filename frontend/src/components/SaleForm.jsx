import { useEffect, useRef, useState } from 'react'
import { canAfford, overBudget, saleErrors } from '../lib/auction.js'
import { formatRupees } from '../lib/format.js'
import Button from './Button.jsx'
import { SelectField, TextField } from './Field.jsx'

/**
 * Where management records the result. `draft` is { teamId, price } and lives in
 * the page, so the team budgets can preview the sale while it is being typed.
 */
export default function SaleForm({ entry, teams, tournament, draft, onDraft, busy, onSold, onUnsold, children }) {
  const [submitted, setSubmitted] = useState(false)
  const form = useRef(null)
  const soldButton = useRef(null)
  const wasBusy = useRef(false)

  // Ready for the next player: put the cursor back on the first field.
  useEffect(() => {
    if (wasBusy.current && !busy) form.current?.elements.team.focus({ preventScroll: true })
    wasBusy.current = busy
  }, [busy])

  const team = teams.find((option) => option.id === Number(draft.teamId))
  const price = Number(draft.price)
  const problems = saleErrors({ entry, team, price, tournament })
  // Going over budget shows straight away. The rest waits until "Mark as sold".
  const overspent = team && price > team.remaining_budget ? overBudget(team) : undefined
  const errors = submitted ? problems : { price: overspent }

  function submit(event) {
    event.preventDefault()
    if (Object.keys(problems).length > 0) {
      setSubmitted(true)
      form.current.elements[problems.team ? 'team' : 'price'].focus()
      return
    }
    setSubmitted(false)
    onSold(team, price, soldButton.current)
  }

  return (
    <form ref={form} onSubmit={submit} noValidate className="border-t border-line px-5 pt-5 pb-3 lg:px-7">
      <fieldset disabled={busy} className="grid items-start gap-x-7 gap-y-4 sm:grid-cols-2 xl:grid-cols-[1.15fr_1fr_auto]">
        <SelectField
          label="Sold to"
          name="team"
          value={draft.teamId}
          error={errors.team}
          onChange={(event) => onDraft({ ...draft, teamId: event.target.value })}
        >
          <option value="">Select team</option>
          {teams.map((option) => (
            <option key={option.id} value={option.id} disabled={!canAfford(option, entry, tournament)}>
              {option.name} ({formatRupees(option.remaining_budget)} left)
            </option>
          ))}
        </SelectField>
        <TextField
          label="Final price"
          name="price"
          prefix="₹"
          inputMode="numeric"
          autoComplete="off"
          placeholder="Enter amount"
          value={draft.price}
          error={errors.price}
          onChange={(event) => onDraft({ ...draft, price: event.target.value.replace(/\D/g, '').slice(0, 9) })}
        />
        <div className="flex gap-4 sm:col-span-2 xl:col-span-1 xl:pt-4">
          <Button ref={soldButton} type="submit" size="lg" className="grow">
            Mark as sold
          </Button>
          <Button
            variant="secondary"
            size="lg"
            className="grow"
            onClick={() => {
              setSubmitted(false)
              onUnsold()
            }}
          >
            Unsold
          </Button>
        </div>
      </fieldset>
      {children}
    </form>
  )
}
