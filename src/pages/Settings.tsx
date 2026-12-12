import { usePwa } from '../pwa/context'
import { useStore } from '../store/storeContext'
import type { ThemePreference } from '../store/storage'

function buildDateLabel(iso: string): string {
  const [year, month, day] = iso.split('-').map(Number)
  if (!year || !month || !day) return iso
  return new Date(year, month - 1, day).toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

const themeChoices: { id: ThemePreference; label: string }[] = [
  { id: 'light', label: 'Light' },
  { id: 'dark', label: 'Dark' },
  { id: 'system', label: 'Match device' },
]

export function Settings() {
  const { status, checkForUpdates, reload } = usePwa()
  const { state, setTheme } = useStore()
  const checking = status === 'checking'

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <header>
        <h1 className="page-title">Settings</h1>
        <p className="mt-1 text-[15px] text-muted">This copy of the app, and whether a newer one is waiting.</p>
      </header>

      <section aria-labelledby="appearance" className="paper p-4 sm:p-5">
        <h2 id="appearance" className="kicker">
          Appearance
        </h2>
        <p className="mt-2 text-[15px] text-muted">Paper in the light, dark ink at night. Your choice is saved on this phone.</p>
        <div className="mt-3 grid grid-cols-3 gap-2" role="group" aria-label="Theme">
          {themeChoices.map((choice) => {
            const selected = state.theme === choice.id
            return (
              <button
                key={choice.id}
                type="button"
                aria-pressed={selected}
                onClick={() => setTheme(choice.id)}
                className={`h-11 rounded-[10px] text-sm font-[650] ${
                  selected ? 'bg-brand text-white' : 'border border-line bg-surface text-ink'
                }`}
              >
                {choice.label}
              </button>
            )
          })}
        </div>
      </section>

      <section aria-labelledby="version" className="paper p-4 sm:p-5">
        <h2 id="version" className="kicker">
          App version
        </h2>
        <p className="mt-2 text-lg font-semibold">{__APP_VERSION__}</p>
        <p className="mt-1 text-sm text-muted">
          {buildDateLabel(__APP_BUILD_DATE__)} · {__APP_BUILD_SHA__}
        </p>
      </section>

      <section aria-labelledby="updates" className="paper p-4 sm:p-5">
        <h2 id="updates" className="kicker">
          Updates
        </h2>
        <p className="mt-2 text-[15px] text-muted">
          Lessons already on this phone keep working offline. A check needs a connection. If your network blocks the
          site, a VPN usually gets through.
        </p>
        <button
          type="button"
          onClick={() => void checkForUpdates()}
          disabled={checking}
          className="mt-4 inline-flex h-12 w-full items-center justify-center rounded-[10px] bg-brand px-4 text-[15px] font-[650] text-white disabled:opacity-60 sm:w-auto"
        >
          {checking ? 'Checking…' : 'Check for updates'}
        </button>
        {status === 'ready' && (
          <button
            type="button"
            onClick={reload}
            className="mt-3 block text-left text-[15px] font-semibold text-brand-ink"
          >
            New version ready – tap to reload
          </button>
        )}
        {status === 'current' && (
          <p role="status" className="mt-3 text-[15px] font-medium text-brand-ink">
            You&apos;re up to date
          </p>
        )}
        {status === 'offline' && (
          <p role="status" className="mt-3 text-[15px] text-ink">
            Couldn&apos;t check for an update. Try a VPN, or connect to a network and try again.
          </p>
        )}
      </section>
    </div>
  )
}
