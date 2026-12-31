import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { useAuction } from '../state/useAuction.js'
import { Down, Person } from './Icons.jsx'

const ROLES = { organizer: 'Organiser', team_owner: 'Team owner', player: 'Player' }
const ITEM = 'flex min-h-11 w-full items-center rounded-md px-3 text-left hover:bg-line'

export default function AccountMenu() {
  const { leave, signOut, user: currentUser } = useAuction()
  const [open, setOpen] = useState(false)
  const menu = useRef(null)
  const toggle = useRef(null)

  useEffect(() => {
    if (!open) return
    const onPointer = (event) => !menu.current.contains(event.target) && setOpen(false)
    const onKey = (event) => {
      if (event.key !== 'Escape') return
      setOpen(false)
      toggle.current.focus()
    }
    document.addEventListener('pointerdown', onPointer)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onPointer)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div ref={menu} className="relative">
      <button
        ref={toggle}
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="flex min-h-11 items-center gap-3 text-sm font-medium whitespace-nowrap"
      >
        <span className="grid size-9 place-items-center rounded-full bg-line">
          <Person className="size-6" />
        </span>
        {currentUser.full_name} ({ROLES[currentUser.role]})
        <Down className={`size-4 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="absolute top-full left-0 z-20 mt-2 w-64 rounded-lg border border-line bg-raised p-1.5 shadow-xl shadow-black/50 lg:right-0 lg:left-auto">
          <button
            type="button"
            className={ITEM}
            onClick={() => {
              leave()
              setOpen(false)
            }}
          >
            Switch tournament
          </button>
          <button type="button" className={ITEM} onClick={signOut}>
            Sign out
          </button>
          {import.meta.env.DEV && (
            <Link to="/components" className={ITEM} onClick={() => setOpen(false)}>
              See all UI components
            </Link>
          )}
        </div>
      )}
    </div>
  )
}
