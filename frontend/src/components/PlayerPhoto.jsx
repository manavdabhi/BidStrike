import { initials } from '../lib/format.js'

const SIZES = { sm: 'size-14 text-xl', md: 'size-20 2xl:size-[5.5rem] text-3xl' }

/** A player's thumbnail. Shows initials until they have uploaded a photo. */
export default function PlayerPhoto({ player, size = 'sm' }) {
  const shape = `shrink-0 rounded-md border border-line bg-linear-to-b from-[#1b3052] to-[#14233f] ${SIZES[size]}`
  if (player.photo) return <img src={player.photo} alt="" className={`object-cover object-top pt-1 ${shape}`} />
  return (
    <span aria-hidden="true" className={`display grid place-items-center text-[#a9c4f5] ${shape}`}>
      {initials(player.full_name)}
    </span>
  )
}
