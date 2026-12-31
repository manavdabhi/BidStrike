import { canAfford } from '../lib/auction.js'
import { formatRupees } from '../lib/format.js'
import { FLIGHT_MS } from '../lib/motion.js'
import { teamColour } from '../lib/teamColour.js'
import Card from './Card.jsx'
import Money from './Money.jsx'

/**
 * Every team's remaining budget. Click a card to choose that team. While a price
 * is being typed, the chosen card shows what the sale would leave.
 */
export default function TeamBudgets({ teams, tournament, entry, draft, soldTo, busy, onPick }) {
  const share = (amount) => `${Math.max((amount / tournament.team_budget) * 100, 0)}%`

  return (
    <Card title="Team budgets" action="Left to spend">
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[repeat(auto-fit,minmax(13.5rem,1fr))]">
        {teams.map((team) => {
          const chosen = !busy && Number(draft.teamId) === team.id
          const after = team.remaining_budget - Number(draft.price)
          const preview = chosen && draft.price && after >= 0
          const justSold = soldTo?.id === team.id
          const delay = justSold ? FLIGHT_MS : 0
          return (
            <li key={team.id}>
              <button
                type="button"
                data-team={team.id}
                aria-pressed={chosen}
                disabled={busy || !entry || !canAfford(team, entry, tournament)}
                onClick={() => onPick(chosen ? '' : String(team.id))}
                style={{ '--team': teamColour(team) }}
                className={`relative w-full overflow-hidden rounded-lg border bg-panel py-3 pr-4 pl-5 text-left transition-colors enabled:hover:bg-raised ${chosen ? 'border-(--team) bg-raised' : 'border-line'} ${justSold ? 'budget-hit' : ''}`}
              >
                <span aria-hidden="true" className={`absolute inset-y-0 left-0 bg-(--team) transition-[width] duration-200 ${chosen ? 'w-2' : 'w-1'}`} />
                <span className="flex items-baseline justify-between gap-3">
                  <span className="truncate font-semibold">{team.name}</span>
                  <span className="shrink-0 text-sm text-muted">
                    {team.player_count} of {tournament.max_players_per_team}
                    <span className="sr-only"> players</span>
                  </span>
                </span>
                <span className="mt-0.5 flex items-baseline gap-2">
                  <Money value={team.remaining_budget} delay={delay} className="text-lg font-semibold tabular-nums" />
                  {preview && <span className="text-sm text-muted tabular-nums">to {formatRupees(after)}</span>}
                </span>
                <span aria-hidden="true" className="relative mt-2.5 block h-2 overflow-hidden rounded-full bg-line">
                  <span
                    className={`absolute inset-y-0 left-0 rounded-full bg-accent transition-[width,opacity] duration-700 ease-out-quick ${preview ? 'opacity-40' : ''}`}
                    style={{ width: share(team.remaining_budget), transitionDelay: `${delay}ms` }}
                  />
                  {preview && (
                    <span
                      className="absolute inset-y-0 left-0 rounded-full bg-accent transition-[width] duration-300 ease-out-quick"
                      style={{ width: share(after) }}
                    />
                  )}
                </span>
              </button>
            </li>
          )
        })}
      </ul>
    </Card>
  )
}
