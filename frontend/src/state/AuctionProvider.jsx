import { useMemo, useReducer } from 'react'
import { auctionEntries, teams as teamRows, tournament } from '../data/dummy.js'
import { currentEntry, passCurrent, queueOf, sellCurrent, withBudgets } from '../lib/auction.js'
import { AuctionContext } from './useAuction.js'

const START = { entries: auctionEntries, history: [], strikes: 0 }

// Each step in `history` keeps the entries from before it, so undo can go back.
// `strikes` only counts up: it brings down the gavel in the logo.
function reducer(state, action) {
  const { entries, history } = state
  const entry = currentEntry(entries)
  switch (action.type) {
    case 'sell':
      return {
        strikes: state.strikes + 1,
        entries: sellCurrent(entries, action.team.id, action.price),
        history: [...history, { before: entries, entry, team: action.team, price: action.price }],
      }
    case 'pass':
      return { ...state, entries: passCurrent(entries), history: [...history, { before: entries, entry }] }
    case 'undo':
      return { ...state, entries: history.at(-1).before, history: history.slice(0, -1) }
    case 'reset':
      return START
    default:
      throw new Error(`Unknown action: ${action.type}`)
  }
}

/** Holds the auction in memory. Refreshing the page starts it again. */
export default function AuctionProvider({ children }) {
  const [{ entries, history, strikes }, dispatch] = useReducer(reducer, START)

  const value = useMemo(
    () => ({
      tournament,
      current: currentEntry(entries),
      queue: queueOf(entries),
      teams: withBudgets(teamRows, entries, tournament),
      strikes,
      lastResult: history.at(-1) ?? null,
      sell: (team, price) => dispatch({ type: 'sell', team, price }),
      pass: () => dispatch({ type: 'pass' }),
      undo: () => dispatch({ type: 'undo' }),
      reset: () => dispatch({ type: 'reset' }),
    }),
    [entries, history, strikes],
  )

  return <AuctionContext value={value}>{children}</AuctionContext>
}
