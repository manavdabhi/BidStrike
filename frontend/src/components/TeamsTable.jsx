import { formatRupees } from '../lib/format.js'
import { teamColour } from '../lib/teamColour.js'

export default function TeamsTable({ teams, tournament }) {
  return (
    <table className="w-full text-left">
      <thead className="text-sm text-muted">
        <tr>
          <th className="pb-2 font-medium">Team</th>
          <th className="hidden pb-2 font-medium md:table-cell">Owner</th>
          <th className="pb-2 text-right font-medium">Players</th>
          <th className="pb-2 pl-4 font-medium md:w-2/5 md:pl-8">Budget left</th>
        </tr>
      </thead>
      <tbody>
        {teams.map((team) => (
          <tr key={team.id} className="border-t border-line">
            <th scope="row" className="py-3 pr-4 font-medium">
              <span aria-hidden="true" className="mr-3 inline-block h-4 w-1 align-[-2px]" style={{ background: teamColour(team) }} />
              {team.name}
            </th>
            <td className="hidden py-3 pr-4 text-muted md:table-cell">{team.owner_name}</td>
            <td className="py-3 text-right whitespace-nowrap">
              {team.player_count} of {tournament.max_players_per_team}
            </td>
            <td className="py-3 pl-4 md:pl-8">
              <div className="flex items-center gap-3">
                <span className="shrink-0 font-semibold tabular-nums md:w-24">{formatRupees(team.remaining_budget)}</span>
                <span aria-hidden="true" className="hidden h-2 grow overflow-hidden rounded-full bg-line md:block">
                  <span className="block h-full rounded-full bg-accent" style={{ width: `${(team.remaining_budget / tournament.team_budget) * 100}%` }} />
                </span>
              </div>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
