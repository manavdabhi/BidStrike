// The rules of the auction, as plain functions. Django will own these later.
// Until then the UI needs them so that dummy sales behave like real ones.

import { formatRupees } from './format.js'

/** Adds player_count, spent and remaining_budget to each team. */
export function withBudgets(teams, entries, tournament) {
  return teams.map((team) => {
    const bought = entries.filter((entry) => entry.sold_to_team_id === team.id)
    const spent = bought.reduce((total, entry) => total + entry.sold_price, 0)
    return {
      logo: null,
      ...team,
      player_count: bought.length,
      spent,
      remaining_budget: tournament.team_budget - spent,
    }
  })
}

export const currentEntry = (entries) => entries.find((entry) => entry.status === 'current') ?? null

/** Players still to come, in order. Unsold players wait here again, at the end. */
export const queueOf = (entries) =>
  entries
    .filter((entry) => entry.status === 'waiting' || entry.status === 'unsold')
    .sort((a, b) => a.queue_position - b.queue_position)

/** Records a result for the current player, then calls up the next one. */
function finishCurrent(entries, result) {
  const updated = entries.map((entry) => (entry.status === 'current' ? { ...entry, ...result } : entry))
  const next = queueOf(updated)[0]
  return updated.map((entry) => (entry === next ? { ...entry, status: 'current' } : entry))
}

export const sellCurrent = (entries, teamId, price) =>
  finishCurrent(entries, { status: 'sold', sold_to_team_id: teamId, sold_price: price })

export const passCurrent = (entries) =>
  finishCurrent(entries, {
    status: 'unsold',
    queue_position: Math.max(...entries.map((entry) => entry.queue_position)) + 1,
  })

export const canAfford = (team, entry, tournament) =>
  team.player_count < tournament.max_players_per_team && team.remaining_budget >= entry.base_price

/** Returns what is wrong with a sale, by field. An empty object means it can go ahead. */
export function saleErrors({ entry, team, price, tournament }) {
  const errors = {}
  if (!team) errors.team = 'Choose the winning team.'
  else if (team.player_count >= tournament.max_players_per_team) errors.team = 'This squad is already full.'

  if (!price) errors.price = 'Enter the final price.'
  else if (price < entry.base_price) errors.price = `The base price is ${formatRupees(entry.base_price)}.`
  else if (team && price > team.remaining_budget) errors.price = overBudget(team)
  return errors
}

export const overBudget = (team) => `Only ${formatRupees(team.remaining_budget)} left in this budget.`
