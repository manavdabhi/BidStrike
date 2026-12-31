# BidStrike plan

What we are building, what exists, what is decided and what comes next.
Last updated: 31 December 2026. When a decision changes, change it here in the same pull request.

Each point is one of three things. **Decided**: agreed. **Assumed**: built that way, nobody
has confirmed it. **Open**: needs an answer, listed under [Open questions](#open-questions).

## The product

A web app for running a cricket tournament auction. Bidding happens by voice in the
room. BidStrike shows who is up and their stats, records the result, and keeps
every squad and budget correct. It does not record individual bids.

| Role | In the database | What they do |
|---|---|---|
| Organiser | `organizer` | Creates the tournament, approves teams, runs the auction |
| Team owner | `team_owner` | Registers a team, follows its squad and budget |
| Player | `player` | Registers with their details and stats |

### How a tournament runs (decided)

1. The organiser creates it: number of teams, one budget for all teams, maximum players per team.
2. Team owners register teams. The organiser approves or rejects each one.
3. Players register and go straight into the pool, with no approval.
4. Players come up one at a time. Management takes the bids by voice.
5. **Sold:** enter the team and price. The player joins that squad and the price comes off its budget.
   **Unsold:** the player goes to the end of the queue.

Stats shown depend on the player: batting for batsmen, bowling for bowlers, both for all-rounders.

### Assumed

- Wicket-keeper is a fourth player type. The UI and the database both have it.
- Players come up in the order they registered.
- The organiser can undo a result.
- A player cannot be sold below the base price.
- An unsold player keeps coming back until someone buys them, because no later-round rules exist yet.

## Where things stand

| Part | State |
|---|---|
| Auction page | Working on dummy data: sell, unsold, undo, budget checks, end of auction |
| Overview page | Working on dummy data |
| Players, Teams, Approvals, Tournament pages | Placeholders |
| Login and registration pages | Not started, not designed |
| Database | `auction.db` has all seven tables, with no rows |
| Backend API | Not in the repo yet |
| Automated tests | None. The auction was checked by hand-driven browser runs |
| `start-ui.bat` | Not confirmed on a real Windows PC |

Refreshing the page restarts the auction, because the UI keeps it in memory.

## Technology

- **UI (decided):** React, Vite, React Router, Tailwind CSS, plain JavaScript, in `frontend/`
- **Database (decided):** SQLite
- **Backend:** Python (decided). Django with a JSON API is recommended, not confirmed.
- It runs locally for now and goes online later.

## Design

The approved design is the dark blue auction screen. New pages should look like they belong to it.

- **Minimal.** Something moves because something happened. Only the background light, the shapes
  behind the player and the "live" dot move by themselves, and slowly.
- **Colours and fonts** live in `frontend/src/index.css`. Change them there, never in a page.
  Main colours: background `#040916`, panels `#0b1424`, accent `#2f7bff`, text `#eef3ff`.
- **Saira** (wide, slanted) is for names, big numbers and headings. **Inter** is for everything else.
- **Each team has one colour** everywhere, chosen from its id in `lib/teamColour.js`. It is not stored.
- **Budget bars show money left**, not money spent.
- Pages must work on a phone, by keyboard, and with reduced motion switched on.
- `/components` shows every shared piece while the dev server is running.
- Pictures in `frontend/public/players` are placeholders cut from the design image.

## Database

`auction.db` follows the tables we proposed, and the allowed `status`, `role` and `player_type`
values are the ones the UI already uses.

| Table | Holds |
|---|---|
| `users` | Name, email, phone, password, role |
| `tournaments` | Name, date, limits, team budget, `default_base_price`, status |
| `teams` | Tournament, owner, name, short name, logo, approval status |
| `players` | User, photo, date of birth, city, type, styles, matches, catches, stumpings |
| `batting_stats`, `bowling_stats` | One row per player |
| `auction_entries` | A player in a tournament: base price, queue position, status, buyer, sold price and time |

Budgets, squad sizes, averages, strike rate and economy are calculated, never stored.

### To fix or watch

1. **Stop keeping `auction.db` in Git before any real person registers.** The repo is public, so
   their phone numbers, emails and passwords would be too, and old versions stay in the history.
   Git also cannot merge two people's copies. Commit the table definitions (migrations or a
   `.sql` file) and add `*.db` to `.gitignore`. The file has no rows today, so nothing has leaked.
2. **Store password hashes only.** Django does this by default.
3. **If we use Django**, decide early whether its models create these tables or are fitted to the
   existing ones. Its own user model does not match `users` as it stands.
4. **Allow only one current player per tournament.** Nothing in the tables prevents two. A unique
   index on `tournament_id` where `status = 'current'` would.
5. **Undoing "unsold" needs the old queue position,** which is not stored anywhere.
6. **One user has one role,** so an organiser cannot also own a team with the same email.

## Connecting the UI to the backend

`frontend/src/data/dummy.js` is the agreed shape of the data. Its exports at the bottom are what
the API should send. Points that are easy to miss:

- `player.full_name` and `team.owner_name` come from `users`, so the API has to join them in.
- Each auction entry includes its whole `player`, with `batting` and `bowling` inside, or left out.
- `average`, `strike_rate`, `economy`, `overs` and `best_figures` arrive already calculated.
- Each team includes `player_count`, `spent` and `remaining_budget`.
- Money is a whole number of rupees.

Proposed endpoints, for the backend team to change or accept:

| Request | Does |
|---|---|
| `POST /api/register`, `/api/login`, `/api/logout`, `GET /api/me` | Accounts |
| `POST /api/tournaments`, `PATCH /api/tournaments/:id` | Create and edit a tournament |
| `GET /api/tournaments/:id/teams`, `POST` to the same address | List and register teams |
| `PATCH /api/teams/:id` | Approve or reject |
| `GET /api/tournaments/:id/players` | The player pool |
| `GET /api/tournaments/:id/auction` | Tournament, current player, queue and teams in one reply |
| `POST /api/tournaments/:id/auction/sell` | `{ entry_id, team_id, price }` |
| `POST /api/tournaments/:id/auction/unsold` | `{ entry_id }` |
| `POST /api/tournaments/:id/auction/undo` | Reverse the last result |

The three auction actions should send back the same reply as `GET .../auction`, so the UI has one
thing to read. Sending `entry_id` stops a double click from selling the next player by mistake.

The backend must repeat every check in `frontend/src/lib/auction.js`: the team is approved, the
squad has room, the price is at least the base price and within the budget. Recording the result
and calling up the next player must happen in one transaction.

On the UI side, only `state/AuctionProvider.jsx` should need to change for the auction itself.
Overview reads from it too.

## Next steps

Steps 1 and 2 can happen side by side.

1. **Finish the organiser's pages on dummy data (UI)**
   - [ ] Tournament: create and edit the limits and budget
   - [ ] Approvals: approve or reject waiting teams
   - [ ] Players: the pool, with search, a filter by type, and each player's stats
   - [ ] Teams: each squad, what each player cost, money left
2. **Start the backend (backend team)**
   - [ ] Confirm the framework
   - [ ] Move `auction.db` out of Git and commit the table definitions
   - [ ] Agree the endpoints above
   - [ ] Build `GET .../auction` first, with made-up rows, so the UI can connect early
3. **Accounts (both)**
   - [ ] Design and build login, team registration and player registration
   - [ ] Show each role only its own pages, and enforce the same on the server
4. **Connect the auction (both)**
   - [ ] Replace the dummy data with the API
   - [ ] Show loading, connection lost, and "someone else already recorded this"
   - [ ] Test the auction rules automatically, on the backend
5. **Rehearse, then go online**
   - [ ] Run a full practice auction with the real number of teams and players
   - [ ] Settle hosting, HTTPS, backups and where photos are stored

## Open questions

| Question | Who can answer | Needed for |
|---|---|---|
| What happens to unsold players in later rounds? Lower price, a limit on tries? | Client | Step 4 |
| Who sets the base price? `default_base_price` suggests the organiser, once per tournament. | Client | Step 1 |
| Can a player go for less than the base price? | Client | Step 4 |
| Does a team have to keep enough money to fill its squad? | Client | Step 4 |
| Is there a minimum squad size? | Client | Step 4 |
| Do players type in their own stats? Does anyone check them? | Client | Step 3 |
| Can team owners and players watch the auction live on their own screens? | Client | Step 4 |
| Is it Django? | Backend team | Step 2 |

## Working together

Four people: one on the UI, three on the backend. The team repo is `manavdabhi/BidStrike`.
UI work happens in a fork and reaches the team repo through a pull request.

1. Before starting, press **Sync fork** on the fork's GitHub page, then `git pull` on your PC.
2. Work on a branch, not on `main`.
3. Before a pull request, run `npm run lint` and `npm run build` in `frontend/`.
4. Open the pull request into `main` of the team repo.

UI work stays in `frontend/` and backend work in its own folder, so the two rarely conflict.
If the shape of the data has to change, agree it first and update `dummy.js` and this file together.

The [README](README.md) covers how to run the UI and where the files are.
