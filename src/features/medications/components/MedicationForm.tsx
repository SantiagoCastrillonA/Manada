import { Save, X } from 'lucide-react'
import { useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { FormError } from '@/features/auth/components/AuthCard'
import { FormField } from '@/features/auth/components/FormField'
import { NativeSelect } from '@/features/households/components/NativeSelect'
import type { Medication } from '../api'
import { toInputValue } from '../datetime'
import { SCHEDULES, medSchema, type MedValues } from '../schemas'
import { medStrings as t } from '../strings'

const textareaClass =
  'min-h-24 w-full rounded-md border border-input bg-background px-3 py-2 text-base shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 md:text-sm'

function toFormValues(m: Medication, tz: string): MedValues {
  return {
    name: m.name,
    dose_amount: m.dose_amount === null ? '' : String(m.dose_amount),
    dose_unit: m.dose_unit ?? '',
    route: m.route ?? '',
    schedule_type: m.schedule_type,
    interval_hours: m.interval_hours === null ? '' : String(m.interval_hours),
    starts_at: toInputValue(m.starts_at, tz),
    ends_at: m.ends_at ? toInputValue(m.ends_at, tz) : '',
    instructions: m.instructions ?? '',
    prescribed_by: m.prescribed_by ?? '',
  }
}

export function MedicationForm({
  medication,
  tz,
  onSubmit,
  onCancel,
}: {
  medication?: Medication
  tz: string
  onSubmit: (values: MedValues) => Promise<unknown>
  onCancel: () => void
}) {
  const [error, setError] = useState<string>()
  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<MedValues>({
    resolver: zodResolver(medSchema),
    defaultValues: medication
      ? toFormValues(medication, tz)
      : {
          name: '',
          dose_amount: '',
          dose_unit: '',
          route: '',
          schedule_type: 'interval',
          interval_hours: '',
          starts_at: toInputValue(new Date().toISOString(), tz),
          ends_at: '',
          instructions: '',
          prescribed_by: '',
        },
  })
  const schedule = useWatch({ control, name: 'schedule_type' })

  return (
    <form
      onSubmit={handleSubmit(async (v) => {
        setError(undefined)
        try {
          await onSubmit(v)
        } catch (e) {
          setError(e instanceof Error ? e.message : t.errors.generic)
        }
      })}
      noValidate
      aria-label={medication ? t.form.editTitle : t.form.newTitle}
      className="space-y-4 rounded-lg border p-4"
    >
      <h2 className="text-lg font-semibold">{medication ? t.form.editTitle : t.form.newTitle}</h2>
      <FormField id="med-name" label={t.fields.name} error={errors.name} {...register('name')} />
      <div className="grid grid-cols-2 gap-3">
        <FormField
          id="med-dose-amount"
          label={t.fields.dose_amount}
          inputMode="decimal"
          error={errors.dose_amount}
          {...register('dose_amount')}
        />
        <FormField id="med-dose-unit" label={t.fields.dose_unit} {...register('dose_unit')} />
      </div>
      <FormField id="med-route" label={t.fields.route} {...register('route')} />
      <div className="space-y-2">
        <Label htmlFor="med-schedule">{t.fields.schedule_type}</Label>
        <NativeSelect id="med-schedule" {...register('schedule_type')}>
          {SCHEDULES.map((s) => (
            <option key={s} value={s}>
              {t.schedule[s]}
            </option>
          ))}
        </NativeSelect>
      </div>
      {schedule === 'interval' && (
        <FormField
          id="med-interval"
          label={t.fields.interval_hours}
          inputMode="numeric"
          error={errors.interval_hours}
          {...register('interval_hours')}
        />
      )}
      <FormField
        id="med-starts"
        label={t.fields.starts_at}
        type="datetime-local"
        error={errors.starts_at}
        {...register('starts_at')}
      />
      <FormField
        id="med-ends"
        label={t.fields.ends_at}
        type="datetime-local"
        error={errors.ends_at}
        {...register('ends_at')}
      />
      <div className="space-y-2">
        <Label htmlFor="med-instructions">{t.fields.instructions}</Label>
        <textarea id="med-instructions" className={textareaClass} {...register('instructions')} />
      </div>
      <FormField
        id="med-prescriber"
        label={t.fields.prescribed_by}
        {...register('prescribed_by')}
      />
      <FormError message={error} />
      <div className="flex gap-3">
        <Button type="button" variant="outline" className="flex-1" onClick={onCancel}>
          <X aria-hidden="true" />
          {t.form.cancel}
        </Button>
        <Button type="submit" className="flex-1" disabled={isSubmitting}>
          <Save aria-hidden="true" />
          {medication ? t.form.save : t.form.create}
        </Button>
      </div>
    </form>
  )
}
