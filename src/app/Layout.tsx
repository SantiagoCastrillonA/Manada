import { CalendarClock, Home, PawPrint, WifiOff } from 'lucide-react'
import { Link, Outlet, useLocation } from 'react-router-dom'
import { useSession } from '@/features/auth/session'
import { useActiveHousehold } from '@/features/households/active-household'
import { HouseholdSwitcher } from '@/features/households/components/HouseholdSwitcher'
import { householdStrings } from '@/features/households/strings'
import { usePushLifecycle } from '@/features/push/use-push-lifecycle'
import { offlineStrings } from '@/lib/offline/strings'
import { useOnline } from '@/lib/offline/use-online'

export function Layout() {
  const { active } = useActiveHousehold()
  const { pathname } = useLocation()
  const { session } = useSession()
  usePushLifecycle(session?.user.id)
  const online = useOnline()
  // Bottom nav only on household screens (not join, onboarding, login, recovery).
  const inPets = pathname === '/' || pathname.startsWith('/mascotas')
  const inHome = pathname.startsWith('/hogar')
  const inUpcoming = pathname.startsWith('/proximos')
  const showNav = !!active && (inPets || inHome || inUpcoming)
  const items = [
    { to: '/', label: householdStrings.nav.pets, Icon: PawPrint, current: inPets },
    { to: '/hogar', label: householdStrings.settingsLink, Icon: Home, current: inHome },
    {
      to: '/proximos',
      label: householdStrings.nav.upcoming,
      Icon: CalendarClock,
      current: inUpcoming,
    },
  ]
  return (
    <div
      className={`mx-auto flex min-h-dvh w-full max-w-md flex-col px-4 py-6 ${showNav ? 'pb-[calc(7rem+env(safe-area-inset-bottom))]' : ''}`}
    >
      {/* Always rendered so aria-live announces the change; takes space only when offline. */}
      <div role="status" aria-live="polite">
        {!online && (
          <p className="neu-pressed mb-4 flex min-h-11 items-center justify-center gap-2 rounded-2xl px-3 text-sm font-semibold text-foreground">
            <WifiOff className="size-4 shrink-0" aria-hidden="true" />
            {offlineStrings.banner}
          </p>
        )}
      </div>
      {active && (
        <header className="mb-4 flex items-center gap-3">
          <Link
            to="/"
            className="inline-flex min-h-11 items-center gap-2 rounded-xl text-lg font-bold tracking-tight"
          >
            <PawPrint className="size-5 shrink-0 text-ring" aria-hidden="true" />
            {householdStrings.appName}
          </Link>
          <div className="min-w-0 flex-1">
            <HouseholdSwitcher />
          </div>
        </header>
      )}
      <main className="flex flex-1 flex-col">
        <Outlet />
      </main>
      {showNav && (
        <nav
          aria-label={householdStrings.nav.label}
          className="fixed inset-x-4 bottom-[calc(0.75rem+env(safe-area-inset-bottom))] z-40 mx-auto max-w-md rounded-[2rem] neu-raised p-2"
        >
          <ul className="flex gap-2">
            {items.map(({ to, label, Icon, current }) => (
              <li key={to} className="flex-1">
                <Link
                  to={to}
                  aria-current={current ? 'page' : undefined}
                  className={`flex min-h-14 flex-col items-center justify-center gap-0.5 rounded-3xl text-xs transition-shadow duration-200 ${current ? 'neu-pressed border border-[var(--neu-edge)] font-bold text-ring' : 'font-medium text-muted-foreground'}`}
                >
                  <Icon
                    className={`size-5 shrink-0 ${current ? 'text-ring' : ''}`}
                    aria-hidden="true"
                  />
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </div>
  )
}
