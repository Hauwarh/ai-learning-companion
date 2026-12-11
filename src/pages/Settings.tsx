import { usePwa } from '../pwa/context'

function buildDateLabel(iso: string): string {
  const [year, month, day] = iso.split('-').map(Number)
  if (!year || !month || !day) return iso
  return new Date(year, month - 1, day).toLocaleDateString(undefined, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

export function Settings() {
  const { status, checkForUpdates, reload } = usePwa()
  const checking = status === 'checking'

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <header>
        <h1 className="text-[26px] font-semibold tracking-tight sm:text-3xl">Settings</h1>
        <p className="mt-1 text-[15px] text-muted">This copy of the app, and whether a newer one is waiting.</p>
      </header>

      <section aria-labelledby="version" className="rounded-2xl border border-line bg-surface p-4 sm:p-5">
        <h2 id="version" className="text-xs font-semibold uppercase tracking-wider text-muted">
          App version
        </h2>
        <p className="mt-2 text-lg font-semibold">{__APP_VERSION__}</p>
        <p className="mt-1 text-sm text-muted">
          {buildDateLabel(__APP_BUILD_DATE__)} · {__APP_BUILD_SHA__}
        </p>
      </section>

      <section aria-labelledby="updates" className="rounded-2xl border border-line bg-surface p-4 sm:p-5">
        <h2 id="updates" className="text-xs font-semibold uppercase tracking-wider text-muted">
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
          className="mt-4 inline-flex h-12 w-full items-center justify-center rounded-xl bg-brand px-4 text-[15px] font-semibold text-white disabled:opacity-60 sm:w-auto"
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
