import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { AuthCard } from '@/features/auth/components/AuthCard'
import { FormField } from '@/features/auth/components/FormField'
import { useActiveHousehold } from '../active-household'
import { useCreateHousehold } from '../api'
import { HouseholdForm } from '../components/HouseholdForm'
import { joinCodeSchema, type JoinCodeValues } from '../schemas'
import { householdStrings as t } from '../strings'

export function OnboardingPage() {
  const navigate = useNavigate()
  const { setActive } = useActiveHousehold()
  const create = useCreateHousehold()
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<JoinCodeValues>({ resolver: zodResolver(joinCodeSchema) })

  return (
    <div className="space-y-4">
      <AuthCard title={t.onboarding.title} description={t.onboarding.description}>
        <h2 className="text-lg font-semibold">{t.onboarding.createTitle}</h2>
        <HouseholdForm
          submitLabel={t.onboarding.create}
          pending={create.isPending}
          error={create.error?.message}
          onSubmit={(v) => create.mutate(v, { onSuccess: setActive })}
        />
      </AuthCard>
      <AuthCard level={2} title={t.onboarding.joinTitle}>
        <form
          noValidate
          className="space-y-4"
          onSubmit={handleSubmit((v) => navigate(`/join/${encodeURIComponent(v.code.trim())}`))}
        >
          <FormField
            id="code"
            label={t.onboarding.code}
            autoCapitalize="characters"
            autoComplete="off"
            error={errors.code}
            {...register('code')}
          />
          <Button type="submit" variant="outline" className="w-full">
            {t.onboarding.join}
          </Button>
        </form>
      </AuthCard>
    </div>
  )
}
