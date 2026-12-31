import { formatRupees, initials, PLAYER_TYPES } from '../lib/format.js'
import { statGroups } from '../lib/stats.js'
import { teamColour } from '../lib/teamColour.js'
import { StatIcon } from './Icons.jsx'

/** Shrinks long names so they stay on one or two lines. */
const nameSize = (name) =>
  name.length > 16 ? 'text-[clamp(1.9rem,6.4cqi,3.4rem)]' : 'text-[clamp(2.2rem,8.6cqi,4.6rem)]'

function Portrait({ player }) {
  return (
    <div className="relative h-64 overflow-hidden sm:h-80 lg:h-auto lg:overflow-visible">
      <div aria-hidden="true" className="absolute inset-0 overflow-hidden">
        <div className="absolute -inset-x-5 inset-y-0 animate-drift bg-linear-to-b from-[#0d2a63] to-[#0a1a38] [clip-path:polygon(0_0,90%_0,34%_100%,0_100%)]" />
        <div className="absolute -inset-x-5 inset-y-0 animate-drift bg-[#12377f]/45 [animation-direction:alternate-reverse] [animation-duration:19s] [clip-path:polygon(66%_26%,88%_26%,48%_84%,26%_84%)]" />
      </div>
      <div key={player.id} className="absolute inset-0 animate-step-in">
        {player.photo ? (
          <img
            src={player.photo}
            alt=""
            className="absolute bottom-0 left-0 max-h-[96%] object-contain object-left-bottom lg:w-full [mask-image:linear-gradient(#000_78%,#0000_99%)]"
          />
        ) : (
          <span
            aria-hidden="true"
            className="display absolute inset-0 grid place-items-center text-[clamp(7rem,13vw,13rem)] font-extrabold text-[#2c5cb8]"
          >
            {initials(player.full_name)}
          </span>
        )}
      </div>
    </div>
  )
}

function Stats({ player }) {
  return statGroups(player).map(({ title, icon, stats }, row) => (
    <div
      key={title}
      className="grid animate-rise items-center gap-x-2 gap-y-2 border-t border-line py-3 @3xl:py-4 @xl:grid-cols-[8rem_1fr] @3xl:grid-cols-[9.5rem_1fr]"
      style={{ animationDelay: `${260 + row * 90}ms` }}
    >
      <h3 className="flex items-center gap-2.5 font-medium text-muted @3xl:text-lg">
        <StatIcon name={icon} className="size-7 text-ink" />
        {title}
      </h3>
      <dl className="grid grid-cols-3 gap-y-3 @md:grid-cols-5">
        {stats.map(([label, value]) => (
          <div key={label} className="flex flex-col-reverse justify-end border-l border-line pl-2.5 @3xl:pl-5">
            <dd className="display text-2xl leading-tight @3xl:text-[1.75rem]">{value}</dd>
            <dt className="text-sm whitespace-nowrap text-muted @3xl:text-base">{label}</dt>
          </div>
        ))}
      </dl>
    </div>
  ))
}

/** Slides over the stats for a moment once a player is sold or passed. */
function Verdict({ result }) {
  const { team, price } = result
  return (
    <div className="absolute inset-0">
      <div className="absolute inset-y-0 right-0 -left-28 animate-slab">
        <div
          className="absolute inset-0 [clip-path:polygon(7rem_0,100%_0,100%_100%,0_100%)]"
          style={{ background: team ? teamColour(team) : 'var(--color-field)' }}
        />
        <div className="absolute inset-0 bg-linear-to-r from-raised to-panel [clip-path:polygon(7.9rem_0,100%_0,100%_100%,0.9rem_100%)]" />
        {/* On phones the slanted edge is off screen, so the colour runs along the top. */}
        <div
          className="absolute inset-x-0 top-0 h-2 lg:hidden"
          style={{ background: team ? teamColour(team) : 'var(--color-field)' }}
        />
      </div>
      <div className="relative flex h-full flex-col justify-center px-6 lg:px-12">
        <p className="display origin-left animate-hammer text-[clamp(4rem,19cqi,10rem)] leading-none font-extrabold uppercase">
          {team ? 'Sold' : 'Unsold'}
        </p>
        <p className="display mt-3 animate-rise text-2xl font-semibold [animation-delay:300ms] lg:text-4xl">
          {team
            ? `${team.name}, ${formatRupees(price)}`
            : result.entry.passes >= 1
              ? 'Available after round two'
              : 'Back to the end of the queue'}
        </p>
      </div>
    </div>
  )
}

/** The player being auctioned right now, big enough to read across a room. */
export default function Stage({ entry, result }) {
  const { player } = entry
  return (
    <div className="relative grid grow overflow-hidden lg:grid-cols-[32.5%_1fr]">
      <Portrait player={player} />
      <div className="@container relative">
        <div
          key={player.id}
          inert={result != null}
          className="flex h-full flex-col justify-center px-5 pt-5 pb-1 lg:pt-7 lg:pr-7 lg:pl-2"
        >
          <h1
            className={`display animate-streak leading-[1.02] font-extrabold uppercase ${nameSize(player.full_name)}`}
          >
            {player.full_name}
          </h1>
          <p className="mt-1 animate-rise text-xl text-muted [animation-delay:120ms] @2xl:text-3xl">
            {PLAYER_TYPES[player.player_type]}
          </p>
          <p className="mt-3 mb-5 flex animate-rise items-baseline gap-5 [animation-delay:190ms] lg:mb-6">
            <span className="text-xl text-muted @2xl:text-3xl">Base price</span>
            <span className="display text-3xl leading-none @2xl:text-5xl">{formatRupees(entry.base_price)}</span>
          </p>
          <Stats player={player} />
        </div>
        {result && <Verdict result={result} />}
      </div>
    </div>
  )
}
