import { useEffect, useState } from 'react'
import { api } from '../lib/api.js'
import { Form, Input, Select } from './Access.jsx'
import Button from '../components/Button.jsx'
import { PLAYER_TYPES } from '../lib/format.js'

const limits = {
  max_teams: 'Maximum teams',
  team_budget: 'Budget per team (₹)',
  max_players_per_team: 'Players per squad',
  default_base_price: 'Base price (₹)',
}
const stats = {
  batting: ['innings', 'not_outs', 'runs', 'balls_faced', 'highest_score', 'fifties', 'hundreds'],
  bowling: [
    'innings',
    'balls_bowled',
    'runs_conceded',
    'wickets',
    'best_wickets',
    'best_runs',
    'five_wicket_hauls',
  ],
}
function Registration({ row, user, enter }) {
  const [kind, setKind] = useState('batsman')
  const owner = user.role === 'team_owner'
  const groups = Object.keys(stats).filter(
    (g) => kind === 'all_rounder' || (kind === 'bowler' ? g === 'bowling' : g === 'batting'),
  )
  async function join(data) {
    if (!owner) {
      const file = data.photo
      delete data.photo
      if (file?.size) {
        if (file.size > 2000000) throw new Error('Choose a photo under 2 MB.')
        data.photo = await new Promise((resolve, reject) => {
          const reader = new FileReader()
          reader.onload = () => resolve(reader.result.split(',')[1])
          reader.onerror = () => reject(new Error('Could not read photo.'))
          reader.readAsDataURL(file)
        })
      }
      for (const key of ['matches', 'catches', 'stumpings']) data[key] = Number(data[key])
      for (const group of groups) {
        data[group] = Object.fromEntries(stats[group].map((key) => [key, Number(data[group + '.' + key])]))
      }
    }
    await api('tournaments/' + row.id + '/' + (owner ? 'teams' : 'players'), 'POST', data)
    enter(row.id)
  }
  return (
    <Form title={row.name} submit={owner ? 'Register team' : 'Register player'} action={join}>
      {owner ? (
        <>
          <Input name="name" label="Team name" />
          <Input name="short_name" label="Team abbreviation" maxLength={12} />
        </>
      ) : (
        <>
          <Input
            name="photo"
            label="Player photo (optional)"
            type="file"
            required={false}
            accept="image/jpeg,image/png,image/webp"
          />
          <Input name="city" label="City" />
          <Select name="player_type" label="Player type" value={kind} onChange={(e) => setKind(e.target.value)}>
            {Object.entries(PLAYER_TYPES).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </Select>
          {['matches', 'catches', 'stumpings'].map((k) => (
            <Input key={k} label={k} name={k} type="number" min="0" defaultValue="0" />
          ))}
          {groups.map((g) => (
            <fieldset key={g} className="grid grid-cols-2 gap-2">
              <legend>{g}</legend>
              {stats[g].map((k) => (
                <Input
                  key={k}
                  label={k.replaceAll('_', ' ')}
                  name={g + '.' + k}
                  type="number"
                  min="0"
                  defaultValue="0"
                />
              ))}
            </fieldset>
          ))}
        </>
      )}
    </Form>
  )
}
export default function Lobby({ user, enter, signOut }) {
  const [rows, setRows] = useState(null)
  const [error, setError] = useState('')
  useEffect(() => {
    api('tournaments')
      .then((r) => setRows(r.tournaments))
      .catch((e) => setError(e.message))
  }, [])
  return (
    <main className="mx-auto max-w-2xl space-y-5 p-6">
      <header className="flex justify-between">
        <h1 className="display text-4xl">Tournaments</h1>
        <button onClick={signOut}>Sign out</button>
      </header>
      {error && <p role="alert">{error}</p>}
      {!rows && !error && <p>Loading tournaments…</p>}
      {rows?.length === 0 && <p>No tournaments available.</p>}
      {rows?.map((row) =>
        row.joined ? (
          <Button key={row.id} onClick={() => enter(row.id)}>
            {row.name}
          </Button>
        ) : (
          <Registration key={row.id} row={row} user={user} enter={enter} />
        ),
      )}
      {user.role === 'organizer' && (
        <Form
          title="Create tournament"
          submit="Create"
          action={async (data) => {
            for (const k of Object.keys(limits)) data[k] = Number(data[k])
            enter((await api('tournaments', 'POST', data)).id)
          }}
        >
          <Input name="name" label="Tournament name" />
          {Object.entries(limits).map(([k, v]) => (
            <Input key={k} name={k} label={v} type="number" min="1" />
          ))}
        </Form>
      )}
    </main>
  )
}
