import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { FormError } from '@/features/auth/components/AuthCard'
import { FormField } from '@/features/auth/components/FormField'
import { householdSchema, type HouseholdValues } from '../schemas'
import { householdStrings as t } from '../strings'
import { NativeSelect } from './NativeSelect'

const DEFAULT_TZ = 'America/Bogota'

function timeZones(): string[] {
  const zones = Intl.supportedValuesOf('timeZone')
  return zones.includes(DEFAULT_TZ) ? zones : [DEFAULT_TZ, ...zones]
}

/** Shared by onboarding (create) and settings (edit). */
export function HouseholdForm({
  defaultValues = { name: '', timezone: DEFAULT_TZ },
  submitLabel,
  pending,
  error,
  onSubmit,
}: {
  defaultValues?: HouseholdValues
  submitLabel: string
  pending: boolean
  error?: string
  onSubmit: (values: HouseholdValues) => void
}) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<HouseholdValues>({ resolver: zodResolver(householdSchema), defaultValues })

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      <FormField id="name" label={t.name} error={errors.name} {...register('name')} />
      <div className="space-y-2">
        <Label htmlFor="timezone">{t.timezone}</Label>
        <NativeSelect id="timezone" {...register('timezone')}>
          {timeZones().map((z) => (
            <option key={z} value={z}>
              {z}
            </option>
          ))}
        </NativeSelect>
        {errors.timezone && (
          <p role="alert" className="text-sm text-destructive">
            {errors.timezone.message}
          </p>
        )}
      </div>
      <FormError message={error} />
      <Button type="submit" className="w-full" disabled={pending}>
        {submitLabel}
      </Button>
    </form>
  )
}
