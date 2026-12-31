import { Link } from 'react-router'
import Button from '../components/Button.jsx'
import Card from '../components/Card.jsx'
import PageHeader from '../components/PageHeader.jsx'
import PlayerPhoto from '../components/PlayerPhoto.jsx'
import StatusBadge from '../components/StatusBadge.jsx'
import TeamsTable from '../components/TeamsTable.jsx'
import UpNext from '../components/UpNext.jsx'
import { formatRupees, PLAYER_TYPES } from '../lib/format.js'
import { useAuction } from '../state/useAuction.js'

export default function Overview() {
  const { tournament, current, queue, teams } = useAuction()
  const approved = teams.filter((team) => team.status === 'approved')

  return (
    <>
      <PageHeader title={tournament.name} badge={<StatusBadge status={tournament.status} />}>
        {approved.length} of {tournament.max_teams} teams approved. Each has {formatRupees(tournament.team_budget)} to
        spend on up to {tournament.max_players_per_team} players.
      </PageHeader>

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(19rem,28.5%)]">
        <div className="grid gap-5">
          <Card title="Up now">
            {current ? (
              <div className="flex flex-wrap items-center gap-x-5 gap-y-4">
                <PlayerPhoto player={current.player} size="md" />
                <div className="grow">
                  <p className="display text-3xl leading-tight uppercase">{current.player.full_name}</p>
                  <p className="text-muted">
                    {PLAYER_TYPES[current.player.player_type]} from {current.player.city}, base price{' '}
                    {formatRupees(current.base_price)}
                  </p>
                </div>
                <Button as={Link} to="/auction">
                  Go to auction
                </Button>
              </div>
            ) : (
              <p className="text-muted">{tournament.status === 'registration' ? 'Registration is open.' : tournament.status === 'base_sales' ? 'Base-price purchases are open.' : 'Auction complete.'}</p>
            )}
          </Card>
          <Card title="Teams">
            <TeamsTable teams={approved} tournament={tournament} />
          </Card>
        </div>
        <UpNext queue={queue} />
      </div>
    </>
  )
}
