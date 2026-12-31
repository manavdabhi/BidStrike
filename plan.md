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
   **Unsold:** the first pass moves the player to the end of the queue. The second puts them in the base-price pool. Once both rounds finish, any approved team with budget and squad space may buy from that pool.

Stats shown depend on the player: batting for batsmen, bowling for bowlers, both for all-rounders.

### Assumed

- Wicket-keeper is a fourth player type. The UI and the database both have it.
- Players come up in the order they registered.
- The organiser can undo a result.
- A player cannot be sold below the base price.
- No minimum squad size or budget reserve is enforced.

## Where things stand

| Part | State |
|---|---|
| Auction page | Connected to the Django API: sales, two rounds, base-price purchases, undo and completion |
| Overview page | Connected to the Django API |
| Players, Teams, Approvals, Tournament pages | Tournament setup, team approvals, rosters and a basic player list are connected |
| Login and registration pages | Implemented for all three roles |
| Database | Django migrations create SQLite tables; runtime databases are ignored |
| Backend API | Django JSON API in backend/ |
| Automated tests | Django API tests include a configurable full rehearsal |
| `start-ui.bat` | Not confirmed on a real Windows PC |

The browser reloads the auction from SQLite and polls every three seconds.

## Technology

- **UI (decided):** React, Vite, React Router, Tailwind CSS, plain JavaScript, in `frontend/`
- **Database (decided):** SQLite
- **Backend:** Python and Django with a same-origin JSON API.
- **Runtime (decided):** local testing and development. Online hosting is deferred.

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

The Django migrations in `backend/auction/migrations/` are the schema. Django handles password hashing, sessions and CSRF. Each user has one role. Each tournament belongs to its organiser. A player has a reusable profile with validated batting/bowling statistics and an optional resized WebP portrait. A team belongs to an owner and tournament. Auction entries belong to one tournament and player. A conditional unique constraint allows at most one current entry per tournament.

Result history stores the old position, status, pass count and successor for undo. Money is integer rupees. Team spending, remaining budget, squad size and derived cricket stats are computed from source data. Transactions serialize SQLite writes. Runtime databases and photos stay out of Git.

## Connecting the UI to the backend

`frontend/src/data/dummy.js` is the agreed shape of the data. Its exports at the bottom are what
the API should send. Points that are easy to miss:

- `player.full_name` and `team.owner_name` come from `users`, so the API has to join them in.
- Each auction entry includes its whole `player`, with `batting` and `bowling` inside, or left out.
- `average`, `strike_rate`, `economy`, `overs` and `best_figures` arrive already calculated.
- Each team includes `player_count`, `spent` and `remaining_budget`.
- Money is a whole number of rupees.

Implemented endpoints (session cookie plus CSRF token on writes):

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

Auction writes require the observed revision. POST to the auction subroutes `buy` with entry_id and team_id for a base-price purchase, or `close` to finish the pool. POST to the players collection to register a player. GET /api/tournaments lists available tournaments.

The auction actions send back the same reply as `GET .../auction`, so the UI has one
thing to read. Sending `entry_id` stops a double click from selling the next player by mistake.

The backend must repeat every check in `frontend/src/lib/auction.js`: the team is approved, the
squad has room, the price is at least the base price and within the budget. Recording the result
and calling up the next player must happen in one transaction.

The auction and overview share the server snapshot through AuctionProvider.

## Next steps

Steps 1 and 2 can happen side by side.

1. **Finish the organiser's pages on dummy data (UI)**
   - [ ] Tournament: create and edit the limits and budget
   - [ ] Approvals: approve or reject waiting teams
   - [ ] Players: the pool, with search, a filter by type, and each player's stats
   - [ ] Teams: each squad, what each player cost, money left
2. **Backend implemented.** Django JSON API, schema migrations, session accounts and a common auction snapshot.
3. **Accounts implemented.** Registration, sign-in, team and player enrolment, and server-enforced tournament permissions.
4. **Auction connected.** Persistent results, conflict handling, live polling, loading/reconnection states, and automated rule tests.
5. **Local rehearsal and recovery.** Rehearsed with 8 teams and 80 players. Local Docker startup and verified SQLite backup tooling are provided. Confirm actual event counts for a matching rehearsal. Online hosting is deferred.

## Open questions

Organiser-set base prices, no below-base sales, and no minimum squad size or reserve are current defaults. Players supply their own stats without verification. Registered owners and players can watch their tournament. Confirm actual event counts for the next local rehearsal. Hosting decisions are deferred.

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


## Tasks 2–5 delivery record

The current target is local testing and development. The implementation is in
`feature/python-auction`, reviewed through [PR #3](https://github.com/manavdabhi/BidStrike/pull/3).

### Task 2 — Python backend

- [x] Implement the JSON API with Django and SQLite.
- [x] Replace the tracked empty database with schema migrations and ignore runtime databases.
- [x] Provide tournament, team, player and auction endpoints.
- [x] Return one auction snapshot containing the tournament, entries, current player, queue and calculated team budgets.

### Task 3 — Accounts and registration

- [x] Add registration, sign-in and sign-out for organisers, team owners and players.
- [x] Enforce tournament permissions on the server and show each role its permitted navigation.
- [x] Register teams for organiser approval.
- [x] Register players with self-submitted statistics and optional validated portraits.

### Task 4 — Persistent auction integration

- [x] Connect the UI to the API and preserve results across refreshes.
- [x] Check approval, squad capacity, integer prices, base price and remaining budget in a transaction.
- [x] Reject stale submissions using entry IDs and auction revisions.
- [x] Persist undo history, including queue positions and pass counts.
- [x] Implement two rounds followed by purchases at the base price.
- [x] Provide live polling, loading, error and reconnection feedback.
- [x] Test permissions, invalid sales, undo, two-round purchases and stale revisions.

### Task 5 — Local rehearsal and recovery

- [x] Run an API rehearsal with 8 teams and 80 players.
- [x] Run a browser rehearsal with separate organiser, owner and player accounts.
- [x] Verify that simultaneous purchases result in one sale and one conflict.
- [x] Restore a SQLite snapshot and verify the completed tournament and sale total.
- [x] Provide local startup instructions and a Docker option bound to loopback.
- [ ] Repeat the rehearsal with actual event counts when supplied.
- [ ] Verify the Windows launcher on a real Windows PC.

Public hosting, DNS, certificates and production backup scheduling are deferred.
