import { useState } from 'react'
import { Link, NavLink, Outlet } from 'react-router'
import { useAuction } from '../state/useAuction.js'
import AccountMenu from './AccountMenu.jsx'
import Ambient from './Ambient.jsx'
import Logo from './Logo.jsx'

const MENU = [
  ['/', 'Overview'],
  ['/auction', 'Auction'],
  ['/players', 'Players'],
  ['/teams', 'Teams'],
  ['/approvals', 'Approvals'],
  ['/tournament', 'Tournament'],
]

export default function Layout() {
  const [menuOpen, setMenuOpen] = useState(false)
  const { strikes, user } = useAuction()

  return (
    <div className="mx-auto flex min-h-dvh max-w-[110rem] flex-col px-4 lg:px-6">
      <Ambient />
      <header className="relative z-10 flex flex-wrap items-center gap-x-6 py-3 xl:flex-nowrap lg:px-4 2xl:gap-x-16">
        <Link to="/" aria-label="BidStrike home">
          <Logo strike={strikes} />
        </Link>
        <button
          type="button"
          aria-expanded={menuOpen}
          aria-controls="main-menu"
          onClick={() => setMenuOpen(!menuOpen)}
          className="ml-auto min-h-11 rounded-lg border border-field px-4 font-medium lg:hidden"
        >
          {menuOpen ? 'Close' : 'Menu'}
        </button>
        <div
          id="main-menu"
          className={`${menuOpen ? 'flex' : 'hidden'} w-full flex-col gap-3 pt-3 lg:flex lg:w-auto lg:grow lg:flex-row lg:items-center lg:justify-between lg:pt-0`}
        >
          <nav aria-label="Main" className="main-nav flex flex-col items-start lg:flex-row lg:gap-x-1 xl:gap-x-3 2xl:gap-x-8">
            {MENU.filter(([path]) => user.role === "organizer" || ["/", "/auction", "/teams", "/players"].includes(path)).map(([path, label]) => (
              <NavLink
                key={path}
                to={path}
                end={path === '/'}
                onClick={() => setMenuOpen(false)}
                className="flex min-h-12 items-center px-3 font-medium text-ink/90 transition-colors hover:text-white aria-[current=page]:font-semibold aria-[current=page]:text-[#5c9aff] 2xl:text-lg"
              >
                {label}
              </NavLink>
            ))}
          </nav>
          <div className="border-line px-3 lg:border-l lg:pr-0 lg:pl-5">
            <AccountMenu />
          </div>
        </div>
      </header>

      <main className="flex grow flex-col pt-2 pb-6">
        <Outlet />
      </main>
    </div>
  )
}
