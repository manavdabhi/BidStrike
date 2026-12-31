# BidStrike

Run a voice-bid cricket auction with a Django JSON API, SQLite and a React interface. Organisers set up tournaments and record sales. Owners register teams. Players register, enter their statistics and optionally upload a portrait.

## Local run

With Python 3.12 and Node 24 installed, run from the project root:

```sh
python -m venv .venv
.venv/bin/python -m pip install -r backend/requirements.txt
.venv/bin/python backend/manage.py migrate
(cd frontend && npm ci && npm run build)
.venv/bin/python backend/manage.py runserver 127.0.0.1:8002
```

Open http://127.0.0.1:8002. Windows users can run `start-ui.bat`. For frontend development run the API as above and `npm run dev` inside `frontend`. Vite proxies API requests to port 8002.

Create an organiser account and tournament. Owners and players use separate accounts to join an open tournament. Under Approvals, approve at least one team. Under Tournament, start the auction after players register. A second pass moves a player into the final base-price pool. When both rounds finish, owners may buy for their approved team and the organiser can record purchases or close the pool. Budgets and squad limits apply throughout. Undo restores the last result and queue position. Closing a pool with unpurchased players is final.

## Verification

Run tests from the backend directory using `../.venv/bin/python manage.py test auction`. Tests create an isolated database and exercise registration, approval, selling, passing, fixed-price purchases, undo, permissions, budget limits and stale revisions. Set `PRACTICE_TEAMS` and `PRACTICE_PLAYERS` to rehearse another event size. The default is 8 teams and 80 players. Run `npm run lint` and `npm run build` in frontend.

## Local Docker option

Run `docker compose up --build -d` from the project root, then open
http://127.0.0.1:8002. Compose runs the app in local development mode, binds port
8002 to loopback and stores the database and portraits in the `auction` volume.
Run `docker compose down` to stop it. Preserve the volume to retain test data.

Online hosting is deferred. The deployment files are retained for future work.

## Local backups and recovery

Accounts, sessions, results, undo history and resized WebP portraits are stored in
SQLite. A snapshot includes both the database records and portraits.

For the Python setup, create a snapshot from the project root:

```sh
mkdir -p backups
python deploy/backup.py backend/db.sqlite3 backups/practice.sqlite3
```

Choose a new destination filename for each snapshot. The utility checks integrity
and foreign keys and refuses to overwrite an existing file.

For Docker, run `docker compose exec app python /app/deploy/backup.py /data/auction.sqlite3 /data/practice-backup.sqlite3`,
then `docker compose cp app:/data/practice-backup.sqlite3 ./practice-backup.sqlite3`.

To restore the Python setup, stop the API, preserve the current database, copy the
snapshot to `backend/db.sqlite3`, then restart the API and check tournament results.
For Docker, stop the app before restoring the snapshot to
`/data/auction.sqlite3` in the volume. The container's bidstrike user needs read/write
access to the restored file and directory. Preserve the original database until
recovery is verified.

See [plan.md](plan.md) for the workflow and remaining decisions.
