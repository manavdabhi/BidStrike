# BidStrike

A web app for running cricket tournament auctions. Team owners and players
register, management takes the bids in the room, and BidStrike shows player
stats, records each sale and keeps team budgets up to date.

## Run the UI

1. Install [Node.js LTS](https://nodejs.org).
2. Double-click `start-ui.bat`. The first run downloads packages, so it takes longer.

On Mac or Linux: `cd frontend && npm install && npm run dev`

## Where things are

| Path | What it holds |
|---|---|
| `frontend/src/pages` | One file per page |
| `frontend/src/components` | Shared pieces: buttons, cards, form fields, menu |
| `frontend/src/index.css` | Colours, fonts and animations |
| `frontend/src/lib/auction.js` | Auction rules: budgets, queue, checks on a sale |
| `frontend/src/state` | The running auction, kept in memory until the API exists |
| `frontend/src/data/dummy.js` | Dummy data, in the shape the API should send |

The UI doesn't connect to a backend yet. It runs on dummy data, and refreshing
the page starts the auction again. The pictures in `frontend/public/players` are
placeholders cut from the design image.
