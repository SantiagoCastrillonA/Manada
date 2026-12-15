import { Link, Outlet } from 'react-router-dom'
import { useActiveHousehold } from '@/features/households/active-household'
import { HouseholdSwitcher } from '@/features/households/components/HouseholdSwitcher'
import { householdStrings } from '@/features/households/strings'

export function Layout() {
  const { active } = useActiveHousehold()
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col px-4 py-6">
      {active && (
        <header className="mb-4 flex items-center gap-3">
          <div className="min-w-0 flex-1">
            <HouseholdSwitcher />
          </div>
          <Link
            to="/hogar"
            className="inline-flex min-h-11 items-center text-sm text-primary underline"
          >
            {householdStrings.settingsLink}
          </Link>
        </header>
      )}
      <main className="flex flex-1 flex-col">
        <Outlet />
      </main>
    </div>
  )
}
