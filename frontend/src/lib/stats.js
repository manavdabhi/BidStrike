// Turns a player into two rows of stats, ready to show on a page. Batsmen get
// batting stats, bowlers get bowling stats, all-rounders get both. Players with
// one skill get a second row about the rest of their career.
// Player objects follow the shape in src/data/dummy.js.

// Averages can be null, for example when a batsman has never been out.
const decimals = (value, places) => (value == null ? '–' : value.toFixed(places))

const batting = (b) => [
  ['Innings', b.innings],
  ['Runs', b.runs],
  ['Average', decimals(b.average, 1)],
  ['Strike rate', decimals(b.strike_rate, 1)],
  ['Highest', b.highest_score],
]

const bowling = (b) => [
  ['Overs', b.overs],
  ['Wickets', b.wickets],
  ['Average', decimals(b.average, 1)],
  ['Economy', decimals(b.economy, 2)],
  ['Best', b.best_figures],
]

function career(player) {
  const stats = [['Matches', player.matches]]
  if (player.batting) stats.push(['50s', player.batting.fifties], ['100s', player.batting.hundreds])
  if (player.bowling) stats.push(['5w hauls', player.bowling.five_wicket_hauls])
  stats.push(['Catches', player.catches])
  if (player.player_type === 'wicket_keeper') stats.push(['Stumpings', player.stumpings])
  return stats
}

export function statGroups(player) {
  const groups = []
  if (player.batting) groups.push({ title: 'Batting', icon: 'bat', stats: batting(player.batting) })
  if (player.bowling) groups.push({ title: 'Bowling', icon: 'ball', stats: bowling(player.bowling) })
  if (groups.length < 2) groups.push({ title: 'Career', icon: 'stumps', stats: career(player) })
  return groups
}
