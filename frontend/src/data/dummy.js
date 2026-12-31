import { withBudgets } from '../lib/auction.js'

// Dummy data for development. All names are made up.
//
// Field names match the database tables, so when the Django API is ready it
// should send objects shaped like the ones exported at the bottom of this file.

export const currentUser = { id: 1, full_name: 'Zain', role: 'organizer' }

export const tournament = {
  id: 1,
  name: 'Riverside Premier League',
  start_date: '2027-02-13',
  max_teams: 8,
  team_budget: 100000,
  max_players_per_team: 15,
  status: 'auction_live',
}

const teamRows = [
  { id: 1, name: 'Rising Royals', short_name: 'RR', owner_name: 'Imran Qureshi', status: 'approved' },
  { id: 2, name: 'Thunder Strikers', short_name: 'TS', owner_name: 'Neha Desai', status: 'approved' },
  { id: 3, name: 'Velocity XI', short_name: 'VXI', owner_name: 'Vikram Shetty', status: 'approved' },
  { id: 4, name: 'Champions United', short_name: 'CU', owner_name: 'Farah Ansari', status: 'approved' },
  { id: 5, name: 'Dream Blazers', short_name: 'DB', owner_name: 'Joseph Pinto', status: 'approved' },
  { id: 6, name: 'Garden City Kings', short_name: 'GCK', owner_name: 'Meera Nair', status: 'pending' },
]

const batting = (innings, not_outs, runs, balls_faced, highest_score, fifties, hundreds) => ({
  innings, not_outs, runs, balls_faced, highest_score, fifties, hundreds,
})
const bowling = (innings, balls_bowled, runs_conceded, wickets, best_wickets, best_runs, five_wicket_hauls) => ({
  innings, balls_bowled, runs_conceded, wickets, best_wickets, best_runs, five_wicket_hauls,
})

const RIGHT = 'Right-hand bat'
const LEFT = 'Left-hand bat'

const playerRows = [
  { id: 1, full_name: 'Rohan Bhosale', player_type: 'batsman', batting_style: RIGHT, bowling_style: null, city: 'Pune', matches: 42, catches: 18, stumpings: 0, batting: batting(41, 5, 1386, 1012, 104, 9, 1) },
  { id: 2, full_name: 'Sameer Khan', player_type: 'bowler', batting_style: RIGHT, bowling_style: 'Right-arm fast', city: 'Nashik', matches: 38, catches: 9, stumpings: 0, bowling: bowling(38, 846, 1043, 57, 5, 19, 2) },
  { id: 3, full_name: 'Arjun Pillai', player_type: 'all_rounder', batting_style: LEFT, bowling_style: 'Left-arm spin', city: 'Kochi', matches: 51, catches: 24, stumpings: 0, batting: batting(46, 8, 1102, 834, 78, 6, 0), bowling: bowling(49, 978, 1141, 48, 4, 22, 0) },
  { id: 4, full_name: 'Dev Rathod', player_type: 'wicket_keeper', batting_style: RIGHT, bowling_style: null, city: 'Surat', matches: 36, catches: 31, stumpings: 12, batting: batting(34, 6, 812, 633, 71, 4, 0) },
  { id: 5, full_name: 'Kabir Sheikh', player_type: 'batsman', batting_style: LEFT, bowling_style: null, city: 'Mumbai', matches: 29, catches: 11, stumpings: 0, batting: batting(29, 3, 947, 654, 92, 7, 0) },
  { id: 6, full_name: 'Nikhil Joshi', player_type: 'bowler', batting_style: RIGHT, bowling_style: 'Leg spin', city: 'Nagpur', matches: 33, catches: 7, stumpings: 0, bowling: bowling(33, 738, 861, 44, 4, 14, 0) },
  { id: 7, full_name: 'Tejas Gowda', photo: '/players/tejas-gowda.webp', player_type: 'all_rounder', batting_style: RIGHT, bowling_style: 'Right-arm medium', city: 'Mysuru', matches: 47, catches: 20, stumpings: 0, batting: batting(43, 11, 1264, 866, 88, 8, 0), bowling: bowling(44, 846, 1100, 41, 5, 27, 1) },
  { id: 8, full_name: 'Yusuf Mirza', player_type: 'bowler', batting_style: LEFT, bowling_style: 'Left-arm fast', city: 'Hyderabad', matches: 25, catches: 4, stumpings: 0, bowling: bowling(25, 564, 733, 31, 4, 25, 0) },
  { id: 9, full_name: 'Aditya Menon', player_type: 'batsman', batting_style: RIGHT, bowling_style: null, city: 'Chennai', matches: 18, catches: 8, stumpings: 0, batting: batting(18, 1, 463, 371, 67, 3, 0) },
  { id: 10, full_name: 'Pranav Salvi', player_type: 'wicket_keeper', batting_style: LEFT, bowling_style: null, city: 'Kolhapur', matches: 22, catches: 17, stumpings: 6, batting: batting(20, 4, 388, 301, 54, 1, 0) },
  { id: 11, full_name: 'Harsh Vora', player_type: 'all_rounder', batting_style: RIGHT, bowling_style: 'Off spin', city: 'Rajkot', matches: 31, catches: 13, stumpings: 0, batting: batting(27, 7, 514, 402, 49, 0, 0), bowling: bowling(30, 588, 706, 26, 3, 18, 0) },
  { id: 12, full_name: 'Faizan Syed', player_type: 'bowler', batting_style: RIGHT, bowling_style: 'Right-arm medium', city: 'Aurangabad', matches: 14, catches: 3, stumpings: 0, bowling: bowling(14, 306, 412, 15, 3, 21, 0) },
  { id: 13, full_name: 'Rohan Mehta', photo: '/players/rohan-mehta.webp', player_type: 'bowler', batting_style: RIGHT, bowling_style: 'Right-arm fast', city: 'Ahmedabad', matches: 34, catches: 10, stumpings: 0, bowling: bowling(34, 762, 927, 46, 4, 17, 0) },
  { id: 14, full_name: 'Arjun Nair', photo: '/players/arjun-nair.webp', player_type: 'batsman', batting_style: LEFT, bowling_style: null, city: 'Thrissur', matches: 45, catches: 21, stumpings: 0, batting: batting(44, 6, 1571, 1098, 112, 10, 2) },
  { id: 15, full_name: 'Kunal Verma', photo: '/players/kunal-verma.webp', player_type: 'all_rounder', batting_style: RIGHT, bowling_style: 'Off spin', city: 'Indore', matches: 39, catches: 16, stumpings: 0, batting: batting(36, 9, 891, 655, 74, 5, 0), bowling: bowling(37, 720, 852, 33, 4, 20, 0) },
  { id: 16, full_name: 'Siddharth Rao', photo: '/players/siddharth-rao.webp', player_type: 'bowler', batting_style: RIGHT, bowling_style: 'Leg spin', city: 'Hubballi', matches: 27, catches: 6, stumpings: 0, bowling: bowling(27, 594, 698, 35, 5, 23, 1) },
  { id: 17, full_name: 'Manish Tiwari', player_type: 'batsman', batting_style: RIGHT, bowling_style: null, city: 'Bhopal', matches: 40, catches: 15, stumpings: 0, batting: batting(39, 4, 1243, 921, 96, 8, 0) },
  { id: 18, full_name: 'Irfan Shaikh', player_type: 'all_rounder', batting_style: LEFT, bowling_style: 'Left-arm fast', city: 'Solapur', matches: 35, catches: 12, stumpings: 0, batting: batting(30, 7, 602, 451, 58, 2, 0), bowling: bowling(35, 690, 834, 37, 4, 19, 0) },
  { id: 19, full_name: 'Gaurav Patil', player_type: 'bowler', batting_style: RIGHT, bowling_style: 'Off spin', city: 'Satara', matches: 28, catches: 9, stumpings: 0, bowling: bowling(28, 612, 745, 34, 4, 26, 0) },
]

const entryRows = [
  { player_id: 1, base_price: 5000, queue_position: 1, status: 'sold', sold_to_team_id: 1, sold_price: 21500 },
  { player_id: 2, base_price: 5000, queue_position: 2, status: 'sold', sold_to_team_id: 2, sold_price: 28000 },
  { player_id: 3, base_price: 5000, queue_position: 3, status: 'sold', sold_to_team_id: 3, sold_price: 18000 },
  { player_id: 4, base_price: 3000, queue_position: 4, status: 'sold', sold_to_team_id: 1, sold_price: 12000 },
  { player_id: 5, base_price: 5000, queue_position: 5, status: 'sold', sold_to_team_id: 5, sold_price: 29000 },
  { player_id: 6, base_price: 3000, queue_position: 6, status: 'sold', sold_to_team_id: 3, sold_price: 9000 },
  { player_id: 17, base_price: 5000, queue_position: 7, status: 'sold', sold_to_team_id: 4, sold_price: 19500 },
  { player_id: 18, base_price: 4000, queue_position: 8, status: 'sold', sold_to_team_id: 3, sold_price: 14000 },
  { player_id: 19, base_price: 3000, queue_position: 9, status: 'sold', sold_to_team_id: 4, sold_price: 12000 },
  { player_id: 7, base_price: 5000, queue_position: 10, status: 'current', sold_to_team_id: null, sold_price: null },
  { player_id: 13, base_price: 4000, queue_position: 11, status: 'waiting', sold_to_team_id: null, sold_price: null },
  { player_id: 14, base_price: 6000, queue_position: 12, status: 'waiting', sold_to_team_id: null, sold_price: null },
  { player_id: 15, base_price: 5500, queue_position: 13, status: 'waiting', sold_to_team_id: null, sold_price: null },
  { player_id: 16, base_price: 4500, queue_position: 14, status: 'waiting', sold_to_team_id: null, sold_price: null },
  { player_id: 8, base_price: 3000, queue_position: 15, status: 'waiting', sold_to_team_id: null, sold_price: null },
  { player_id: 9, base_price: 2000, queue_position: 16, status: 'waiting', sold_to_team_id: null, sold_price: null },
  { player_id: 10, base_price: 2000, queue_position: 17, status: 'waiting', sold_to_team_id: null, sold_price: null },
  { player_id: 11, base_price: 3000, queue_position: 18, status: 'waiting', sold_to_team_id: null, sold_price: null },
  { player_id: 12, base_price: 2000, queue_position: 19, status: 'waiting', sold_to_team_id: null, sold_price: null },
]

// Everything below is worked out from the rows above. The Django API will do
// these calculations later, so pages should only read the results.

const round = (number, places) => Number(number.toFixed(places))
const divide = (a, b, places) => (b > 0 ? round(a / b, places) : null)

export const players = playerRows.map((row) => ({
  photo: null,
  ...row,
  batting: row.batting && {
    ...row.batting,
    average: divide(row.batting.runs, row.batting.innings - row.batting.not_outs, 1),
    strike_rate: divide(row.batting.runs * 100, row.batting.balls_faced, 1),
  },
  bowling: row.bowling && {
    ...row.bowling,
    overs: `${Math.floor(row.bowling.balls_bowled / 6)}.${row.bowling.balls_bowled % 6}`,
    average: divide(row.bowling.runs_conceded, row.bowling.wickets, 1),
    economy: divide(row.bowling.runs_conceded * 6, row.bowling.balls_bowled, 2),
    best_figures: `${row.bowling.best_wickets}/${row.bowling.best_runs}`,
  },
}))

export const auctionEntries = entryRows
  .map((row, index) => ({
    id: index + 1,
    ...row,
    player: players.find((player) => player.id === row.player_id),
  }))
  .sort((a, b) => a.queue_position - b.queue_position)

export const teams = withBudgets(teamRows, auctionEntries, tournament)
