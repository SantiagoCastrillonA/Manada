import { Link, Navigate, useNavigate } from 'react-router-dom'
import { AuthCard } from '@/features/auth/components/AuthCard'
import { useActiveHousehold } from '@/features/households/active-household'
import { PetForm } from '../components/PetForm'
import { petStrings as t } from '../strings'
import { useCanEdit } from '../use-can-edit'

export function PetNewPage() {
  const { active } = useActiveHousehold()
  const canEdit = useCanEdit()
  const navigate = useNavigate()
  if (!active || !canEdit) return <Navigate to="/" replace />
  return (
    <div className="space-y-2">
      <Link to="/" className="inline-flex min-h-11 items-center text-sm text-primary underline">
        {t.backToList}
      </Link>
      <AuthCard title={t.form.newTitle}>
        <PetForm
          key={active.id}
          householdId={active.id}
          onDone={(id) => navigate(`/mascotas/${id}`, { replace: true })}
        />
      </AuthCard>
    </div>
  )
}
