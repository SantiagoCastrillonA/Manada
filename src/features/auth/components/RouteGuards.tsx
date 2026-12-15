import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { authStrings } from '../strings'
import { useSession } from '../session'

function Loading() {
  return (
    <p role="status" className="m-auto text-muted-foreground">
      {authStrings.loading}
    </p>
  )
}

export function RequireAuth() {
  const { session, loading } = useSession()
  const location = useLocation()
  if (loading) return <Loading />
  if (!session)
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />
  return <Outlet />
}

/** For /login and /registro: signed-in users go home (or back to where they came from). */
export function RedirectIfAuth() {
  const { session, loading } = useSession()
  const location = useLocation()
  if (loading) return <Loading />
  if (session) {
    const from = (location.state as { from?: string } | null)?.from
    return <Navigate to={from ?? '/'} replace />
  }
  return <Outlet />
}
