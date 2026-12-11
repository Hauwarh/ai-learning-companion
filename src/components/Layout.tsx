import { NavLink, Outlet, Link } from 'react-router-dom'
import { navItems } from './nav'
import { ProfileIcon, SearchIcon } from './icons'
import { useStore } from '../store/storeContext'

function navClass({ isActive }: { isActive: boolean }) {
  return [
    'flex items-center gap-3 rounded-xl px-3 py-2.5 text-[15px] font-medium transition-colors',
    isActive ? 'bg-brand-soft text-brand-dark' : 'text-muted hover:bg-canvas hover:text-ink',
  ].join(' ')
}

export function Layout() {
  const { state } = useStore()
  const initial = state.name.trim().charAt(0).toUpperCase() || '?'

  return (
    <div className="min-h-dvh">
      {/* Top header */}
      <header className="sticky top-0 z-20 border-b border-line bg-surface/95 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <Link to="/" className="flex min-w-0 items-center gap-2.5">
            <img src={import.meta.env.BASE_URL + "pwa-192x192.png"} alt="" className="h-8 w-8 shrink-0 rounded-lg" />
            <span className="truncate text-[17px] font-semibold tracking-tight">AI Learning Companion</span>
          </Link>
          <div className="flex items-center gap-1">
            <button
              type="button"
              aria-label="Search (coming soon)"
              title="Search (coming soon)"
              className="grid h-11 w-11 place-items-center rounded-full text-muted hover:bg-canvas hover:text-ink"
            >
              <SearchIcon />
            </button>
            <Link
              to="/progress"
              aria-label={`Profile: ${state.name || 'learner'}`}
              className="grid h-11 w-11 place-items-center rounded-full text-muted hover:bg-canvas"
            >
              <span className="grid h-8 w-8 place-items-center rounded-full bg-brand text-sm font-semibold text-white">
                {initial !== '?' ? initial : <ProfileIcon width={18} height={18} />}
              </span>
            </Link>
          </div>
        </div>
      </header>

      <div className="mx-auto flex max-w-6xl">
        {/* Left sidebar: desktop only */}
        <aside className="sticky top-14 hidden h-[calc(100dvh-3.5rem)] w-60 shrink-0 border-r border-line px-3 py-6 md:block">
          <nav aria-label="Main">
            <ul className="space-y-1">
              {navItems.map((item) => (
                <li key={item.to}>
                  <NavLink to={item.to} end={item.to === '/'} className={navClass}>
                    <item.icon />
                    {item.label}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
          <p className="mt-8 px-3 text-xs text-muted">Version 0.1</p>
        </aside>

        {/* Page content. Bottom padding leaves room for the phone tab bar. */}
        <main className="min-w-0 flex-1 px-4 pt-5 pb-28 sm:px-6 md:pb-10">
          <Outlet />
        </main>
      </div>

      {/* Bottom tab bar: phones only */}
      <nav
        aria-label="Main"
        className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden"
      >
        <ul className="mx-auto grid max-w-lg grid-cols-5">
          {navItems.map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  [
                    'flex min-h-16 flex-col items-center justify-center gap-1 px-1 text-[11px] font-medium',
                    isActive ? 'text-brand-dark' : 'text-muted',
                  ].join(' ')
                }
              >
                {({ isActive }) => (
                  <>
                    <span className={`grid h-7 w-12 place-items-center rounded-full ${isActive ? 'bg-brand-soft' : ''}`}>
                      <item.icon width={21} height={21} />
                    </span>
                    {item.shortLabel}
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  )
}
