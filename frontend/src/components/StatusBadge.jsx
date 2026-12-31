const BLUE = 'bg-accent-tint text-[#9cc1ff]'
const GREEN = 'bg-good-tint text-good'
const RED = 'bg-bad-tint text-bad'
const AMBER = 'bg-warn-tint text-warn'
const PLAIN = 'bg-raised text-muted'

const STATUSES = {
  // tournaments
  registration: ['Registration open', AMBER],
  auction_live: ['Auction live', BLUE],
  base_sales: ['Base-price sales', BLUE],
  completed: ['Completed', PLAIN],
  // teams
  pending: ['Waiting for approval', AMBER],
  approved: ['Approved', GREEN],
  rejected: ['Rejected', RED],
  // players in the auction
  waiting: ['In queue', PLAIN],
  current: ['Up now', BLUE],
  sold: ['Sold', GREEN],
  unsold: ['Unsold', AMBER],
}

export default function StatusBadge({ status }) {
  const [label, colours] = STATUSES[status]
  return (
    <span
      className={`inline-flex items-center gap-2 rounded px-2 py-0.5 text-sm font-medium whitespace-nowrap ${colours}`}
    >
      {status === 'auction_live' && <span className="size-2 animate-live rounded-full bg-accent" />}
      {label}
    </span>
  )
}
