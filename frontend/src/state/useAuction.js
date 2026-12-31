import { createContext, use } from 'react'

export const AuctionContext = createContext(null)

/** The running auction: who is up, who is next, every team's budget, and the actions. */
export const useAuction = () => use(AuctionContext)
