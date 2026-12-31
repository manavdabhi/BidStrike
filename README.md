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

## Production and recovery

The Compose configuration targets one persistent Linux host with Docker, DNS pointing to the host and inbound TCP 80/443. Set DOMAIN and DJANGO_SECRET_KEY in a private .env file (generate the secret with `python -c "import secrets; print(secrets.token_urlsafe(64))"`). Run `docker compose up --build -d`. Caddy obtains and renews TLS certificates and forwards traffic to the private Gunicorn service. Never expose Gunicorn directly with TRUST_TLS_PROXY enabled. Keep the same secret across restarts.

The auction volume holds accounts, sessions, results, undo history and resized WebP portraits. Each snapshot covers both database and photos. Schedule snapshots before events and regularly during and after them. Create a fresh snapshot with a unique filename via `docker compose exec app python /app/deploy/backup.py /data/auction.sqlite3 /data/practice-backup.sqlite3`, then copy it out with `docker compose cp app:/data/practice-backup.sqlite3 ./practice-backup.sqlite3`. Keep encrypted copies off-host with restricted access. A snapshot on the same volume alone cannot recover a lost host.

For recovery, restore to a fresh volume with the application stopped, copy the verified snapshot to /data/auction.sqlite3, and grant the container's bidstrike user read/write access to the file and directory. Start the same app version and check tournament results before admitting traffic. Keep the original volume until recovery is verified. Back up the deployment secret separately. DNS, hostname, off-host backup destination and retention policy are deployment-specific.

See [plan.md](plan.md) for the workflow and remaining decisions.
