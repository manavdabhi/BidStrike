import { formatRupees, PLAYER_TYPES } from '../lib/format.js'
import { useSlidingRows } from '../lib/motion.js'
import Card from './Card.jsx'
import PlayerPhoto from './PlayerPhoto.jsx'

const SHOWN = 4

/** The next few players. Rows slide up as the queue moves. */
export default function UpNext({ queue, className = '' }) {
  const list = useSlidingRows()
  const more = queue.length - SHOWN
  return (
    <Card title="Up next" action={more > 0 && `${more} more after these`} className={`flex flex-col overflow-hidden ${className}`}>
      {queue.length === 0 && <p className="text-muted">No players left in the queue.</p>}
      <ul ref={list} className="relative grid grow auto-rows-fr grid-rows-4">
        {queue.slice(0, SHOWN).map((entry) => (
          <li key={entry.id} data-key={entry.id} className="flex items-center gap-5 border-t border-line py-2.5">
            <PlayerPhoto player={entry.player} size="md" />
            <div className="min-w-0">
              <p className="truncate text-lg font-semibold">{entry.player.full_name}</p>
              <p className="text-muted">
                {PLAYER_TYPES[entry.player.player_type]}
                {entry.status === 'unsold' && <span className="text-warn">, unsold earlier</span>}
              </p>
              <p className="text-muted">
                Base price <span className="ml-1 font-semibold text-ink">{formatRupees(entry.base_price)}</span>
              </p>
            </div>
          </li>
        ))}
      </ul>
    </Card>
  )
}
