import { Outlet } from 'react-router-dom'
import { useActiveHousehold } from '../active-household'
import { OnboardingPage } from '../pages/OnboardingPage'
import { householdStrings } from '../strings'

/** Inside RequireAuth: users without any household see onboarding instead of the page. */
export function RequireHousehold() {
  const { active, loading } = useActiveHousehold()
  if (loading)
    return (
      <p role="status" className="m-auto text-muted-foreground">
        {householdStrings.loading}
      </p>
    )
  if (!active) return <OnboardingPage />
  return <Outlet />
}
