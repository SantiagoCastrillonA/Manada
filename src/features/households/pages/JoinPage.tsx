import { useEffect, useRef } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { AuthCard, FormError } from '@/features/auth/components/AuthCard'
import { useActiveHousehold } from '../active-household'
import { useAcceptInvite } from '../api'
import { householdStrings as t } from '../strings'

/** Under RequireAuth: signed-out visitors go to /login and come back here. */
export function JoinPage() {
  const { code = '' } = useParams()
  const navigate = useNavigate()
  const { setActive } = useActiveHousehold()
  const accept = useAcceptInvite()
  const started = useRef(false)

  useEffect(() => {
    if (started.current) return // StrictMode runs effects twice; accept only once
    started.current = true
    accept.mutate(code, {
      onSuccess: (householdId) => {
        setActive(householdId)
        toast.success(t.join.done)
        navigate('/', { replace: true })
      },
    })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  if (!accept.isError)
    return (
      <p role="status" className="m-auto text-muted-foreground">
        {t.join.joining}
      </p>
    )
  return (
    <AuthCard title={t.join.failedTitle}>
      <FormError message={accept.error.message} />
      <Button asChild className="w-full">
        <Link to="/">{t.join.home}</Link>
      </Button>
    </AuthCard>
  )
}
