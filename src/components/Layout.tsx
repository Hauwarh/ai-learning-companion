import { NavLink, Outlet, Link } from 'react-router-dom'
import { navItems, phoneNavItems } from './nav'
import { BookIcon, SettingsIcon } from './icons'
import { useStore } from '../store/storeContext'

function navClass({ isActive }: { isActive: boolean }) {
  return [
    'flex items-center gap-3 rounded-xl px-2 py-2 text-[15px] font-semibold',
    isActive ? 'text-brand dark:text-ink' : 'text-muted hover:text-ink',
  ].join(' ')
}

export function Layout() {
  const { state } = useStore()

  return (
    <div className="min-h-dvh">
      <div className="nb-margin" aria-hidden="true" />
      <header className="sticky top-0 z-20 border-b border-line bg-canvas/85 backdrop-blur-md">
        <div className="mx-auto flex h-[60px] max-w-6xl items-center justify-between gap-3 pr-3 pl-9 md:px-6">
          <Link to="/" className="flex min-w-0 items-center gap-2.5">
            <span className="grid h-[30px] w-[30px] shrink-0 place-items-center rounded-lg bg-brand text-white">
              <BookIcon width={17} height={17} strokeWidth={2} />
            </span>
            <span className="truncate text-[17.5px] font-[650] tracking-tight text-heading">Learn Companion</span>
          </Link>
          <Link
            to="/settings"
            aria-label="Settings"
            title="Settings"
            className="grid h-11 w-11 place-items-center rounded-full text-[#3A4060] hover:bg-surface dark:text-ink"
          >
            <SettingsIcon width={22} height={22} strokeWidth={2} />
          </Link>
        </div>
      </header>

      <div className="mx-auto flex max-w-6xl">
        <aside className="sticky top-[60px] hidden h-[calc(100dvh-60px)] w-60 shrink-0 border-r border-line px-3 py-6 md:block">
          <nav aria-label="Main">
            <ul className="space-y-1">
              {navItems.map((item) => (
                <li key={item.to}>
                  <NavLink to={item.to} end={item.to === '/'} className={navClass}>
                    {({ isActive }) => (
                      <>
                        <span className={`tab-pill ${isActive ? 'on text-[#232C6B]' : ''}`}>
                          <item.icon width={22} height={22} strokeWidth={2} className="relative" />
                        </span>
                        {item.label}
                      </>
                    )}
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
          <p className="mt-8 px-3 text-xs text-muted">{__APP_VERSION__}</p>
          <p className="sr-only">Signed in as {state.name || 'learner'}</p>
        </aside>

        {/*
          Bottom padding clears the fixed phone tab bar, including the home-indicator
          inset. --app-tab is 0 from the md breakpoint up, where the bar is hidden.
          Left padding keeps text to the right of the pink margin line.
        */}
        <main className="min-w-0 flex-1 pr-5 pt-4 pb-[calc(var(--app-tab)+1.25rem)] pl-9 md:px-8 md:pt-6 md:pb-10">
          <Outlet />
        </main>
      </div>

      <nav
        aria-label="Main"
        className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] md:hidden"
      >
        <ul className="mx-auto grid max-w-lg grid-cols-5">
          {phoneNavItems.map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  [
                    'flex min-h-[72px] flex-col items-center justify-center gap-0.5 px-1 text-[11px] font-semibold',
                    isActive ? 'font-bold text-brand dark:text-ink' : 'text-[#626885] dark:text-muted',
                  ].join(' ')
                }
              >
                {({ isActive }) => (
                  <>
                    <span className={`tab-pill ${isActive ? 'on text-[#232C6B]' : ''}`}>
                      <item.icon width={22} height={22} strokeWidth={2} className="relative" />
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
