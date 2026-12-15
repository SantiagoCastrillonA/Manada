import { Home, PawPrint } from 'lucide-react'
import { Link, Outlet, useLocation } from 'react-router-dom'
import { useActiveHousehold } from '@/features/households/active-household'
import { HouseholdSwitcher } from '@/features/households/components/HouseholdSwitcher'
import { householdStrings } from '@/features/households/strings'

export function Layout() {
  const { active } = useActiveHousehold()
  const { pathname } = useLocation()
  // Bottom nav only on household screens (not join, onboarding, login, recovery).
  const inPets = pathname === '/' || pathname.startsWith('/mascotas')
  const inHome = pathname.startsWith('/hogar')
  const showNav = !!active && (inPets || inHome)
  const items = [
    { to: '/', label: householdStrings.nav.pets, Icon: PawPrint, current: inPets },
    { to: '/hogar', label: householdStrings.settingsLink, Icon: Home, current: inHome },
  ]
  return (
    <div
      className={`mx-auto flex min-h-dvh w-full max-w-md flex-col px-4 py-6 ${showNav ? 'pb-[calc(5rem+env(safe-area-inset-bottom))]' : ''}`}
    >
      {active && (
        <header className="mb-4 flex items-center gap-3">
          <Link
            to="/"
            className="inline-flex min-h-11 items-center gap-2 rounded-md text-lg font-semibold outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
          >
            <PawPrint className="size-5 shrink-0 text-primary" aria-hidden="true" />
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
          className="fixed inset-x-0 bottom-0 z-40 border-t bg-background pb-[env(safe-area-inset-bottom)]"
        >
          <ul className="mx-auto flex max-w-md">
            {items.map(({ to, label, Icon, current }) => (
              <li key={to} className="flex-1">
                <Link
                  to={to}
                  aria-current={current ? 'page' : undefined}
                  className={`flex min-h-14 flex-col items-center justify-center gap-0.5 text-xs outline-none focus-visible:ring-[3px] focus-visible:ring-inset focus-visible:ring-ring/50 ${current ? 'font-semibold text-foreground' : 'text-muted-foreground'}`}
                >
                  <Icon
                    className={`size-5 shrink-0 ${current ? 'text-primary' : ''}`}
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
