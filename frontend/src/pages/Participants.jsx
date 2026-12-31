import { Navigate } from 'react-router'
import { useAuction } from '../state/useAuction.js'
import { formatRupees } from '../lib/format.js'
import { Form, Input } from './Access.jsx'

export default function Participants({ page }) {
  const { tournament: t, user, entries, teams, change, path } = useAuction()
  if (['approvals', 'tournament'].includes(page) && user.role !== 'organizer') return <Navigate to="/" replace />
  if (page === 'tournament')
    return (
      <section className="space-y-4">
        {t.status === 'registration' ? (
          <>
            <Form
              title={t.name}
              submit="Save settings"
              action={(d) =>
                change(
                  path,
                  'PATCH',
                  Object.fromEntries(Object.entries(d).map(([k, v]) => [k, k === 'name' ? v : Number(v)])),
                )
              }
            >
              <Input name="name" label="Tournament name" defaultValue={t.name} />
              {['team_budget', 'max_teams', 'max_players_per_team', 'default_base_price'].map((k) => (
                <Input key={k} name={k} label={k.replaceAll('_', ' ')} type="number" min="1" defaultValue={t[k]} />
              ))}
            </Form>
            <button onClick={() => change(path, 'PATCH', { status: 'auction_live' })}>
              Close registration and start auction
            </button>
          </>
        ) : (
          <h1 className="display text-4xl">
            {t.name} · {t.status.replaceAll('_', ' ')}
          </h1>
        )}
      </section>
    )
  if (page === 'players')
    return (
      <section>
        <h1 className="display text-4xl">Player pool</h1>
        {entries.map((e) => (
          <p className="border-b border-line py-3" key={e.id}>
            {e.player.full_name} · {e.player.player_type.replaceAll('_', ' ')} · {e.status}
          </p>
        ))}
      </section>
    )
  return (
    <section>
      <h1 className="display text-4xl">{page === 'teams' ? 'Teams' : 'Team approvals'}</h1>
      {teams.map((team) => (
        <article key={team.id} className="my-4 space-y-2 rounded border border-line p-4">
          <h2 className="text-xl">
            {team.name} · {team.status}
          </h2>
          {page === 'approvals' && t.status === 'registration' ? (
            <div className="flex gap-4">
              {['approved', 'rejected'].map((s) => (
                <button
                  disabled={team.status === s}
                  key={s}
                  onClick={() => change('teams/' + team.id, 'PATCH', { status: s })}
                >
                  {s === 'approved' ? 'Approve' : 'Reject'}
                </button>
              ))}
            </div>
          ) : (
            <>
              <p>{formatRupees(team.remaining_budget)} left</p>
              {entries
                .filter((e) => e.sold_to_team_id === team.id)
                .map((e) => (
                  <p key={e.id}>
                    {e.player.full_name} · {formatRupees(e.sold_price)}
                  </p>
                ))}
            </>
          )}
        </article>
      ))}
    </section>
  )
}
