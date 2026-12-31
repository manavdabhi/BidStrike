import Button from '../components/Button.jsx'
import Card from '../components/Card.jsx'
import { SelectField, TextField } from '../components/Field.jsx'
import PageHeader from '../components/PageHeader.jsx'
import StatusBadge from '../components/StatusBadge.jsx'
import { PLAYER_TYPES } from '../lib/format.js'

const STATUS_GROUPS = {
  Tournament: ['registration', 'auction_live', 'completed'],
  Team: ['pending', 'approved', 'rejected'],
  Player: ['waiting', 'current', 'sold', 'unsold'],
}

/** A reference page for the team: every shared piece in one place. */
export default function Components() {
  return (
    <>
      <PageHeader title="UI components">The shared pieces every page is built from.</PageHeader>
      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Buttons">
          <div className="flex flex-wrap items-center gap-3">
            <Button>Save changes</Button>
            <Button variant="secondary">Cancel</Button>
            <Button variant="danger">Reject team</Button>
            <Button disabled>Unavailable</Button>
            <Button size="lg">Mark as sold</Button>
          </div>
        </Card>
        <Card title="Statuses">
          <dl className="grid gap-3">
            {Object.entries(STATUS_GROUPS).map(([group, statuses]) => (
              <div key={group} className="flex flex-wrap items-center gap-2">
                <dt className="w-24 text-muted">{group}</dt>
                {statuses.map((status) => (
                  <dd key={status}>
                    <StatusBadge status={status} />
                  </dd>
                ))}
              </div>
            ))}
          </dl>
        </Card>
        <Card title="Form fields" className="lg:col-span-2">
          <div className="grid gap-5 sm:grid-cols-2">
            <TextField label="Team name" placeholder="Rising Royals" />
            <SelectField label="Player type" options={PLAYER_TYPES} placeholder="Choose a type" />
            <TextField label="Team budget" type="number" min="0" defaultValue="100000" hint="In rupees. Every team gets the same." />
            <TextField label="Final price" prefix="₹" inputMode="numeric" defaultValue="120000" error="Only ₹66,500 left in this budget." />
          </div>
        </Card>
      </div>
    </>
  )
}
