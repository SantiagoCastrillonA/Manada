import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { AuthCard } from '@/features/auth/components/AuthCard'
import { useActiveHousehold } from '@/features/households/active-household'
import { usePet } from '../api'
import { PetForm } from '../components/PetForm'
import { petStrings as t } from '../strings'
import { useCanEdit } from '../use-can-edit'
import { PetNotFound } from './PetNotFound'

export function PetEditPage() {
  const { petId } = useParams()
  const { active } = useActiveHousehold()
  const canEdit = useCanEdit()
  const pet = usePet(petId)
  const navigate = useNavigate()

  if (pet.isPending)
    return (
      <p role="status" className="m-auto text-muted-foreground">
        {t.loading}
      </p>
    )
  if (!pet.data || !active) return <PetNotFound />
  if (!canEdit) return <Navigate to={`/mascotas/${pet.data.id}`} replace />
  return (
    <div className="space-y-2">
      <Link
        to={`/mascotas/${pet.data.id}`}
        className="inline-flex min-h-11 items-center text-sm text-primary underline"
      >
        {pet.data.name}
      </Link>
      <AuthCard title={t.form.editTitle}>
        <PetForm
          householdId={pet.data.household_id}
          pet={pet.data}
          onDone={(id) => navigate(`/mascotas/${id}`, { replace: true })}
        />
      </AuthCard>
    </div>
  )
}
