import { useAuction } from '../state/useAuction.js'
import { formatRupees } from '../lib/format.js'
import { Form, Select } from './Access.jsx'

export default function BaseSales() {
  const { user, entries, teams, mutate, undo, lastResult, tournament } = useAuction()
  const organiser = user.role === 'organizer'
  return (
    <div className="space-y-4 p-5">
      <h1 className="display text-4xl">Base-price sales</h1>
      {entries
        .filter((e) => e.status === 'available')
        .map((e) => {
          const choices = teams.filter(
            (t) =>
              t.status === 'approved' &&
              (organiser || t.owner_id === user.id) &&
              t.remaining_budget >= e.base_price &&
              t.player_count < tournament.max_players_per_team,
          )
          const label = e.player.full_name + ' · ' + formatRupees(e.base_price)
          return choices.length ? (
            <Form
              key={e.id}
              title={label}
              submit="Buy at base price"
              action={(d) => mutate('buy', { entry_id: e.id, team_id: Number(d.team) })}
            >
              <Select name="team" label="Team">
                {choices.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </Select>
            </Form>
          ) : (
            <p key={e.id}>{label}</p>
          )
        })}
      {organiser && (
        <div className="flex gap-4">
          {lastResult && <button onClick={undo}>Undo last result</button>}
          <button
            onClick={() => {
              if (window.confirm('Close base-price sales and finish this tournament?')) mutate('close')
            }}
          >
            Finish tournament
          </button>
        </div>
      )}
    </div>
  )
}
