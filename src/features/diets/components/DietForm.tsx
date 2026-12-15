import { Save, X } from 'lucide-react'
import { useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { format, parseISO } from 'date-fns'
import { es } from 'date-fns/locale'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { FormError } from '@/features/auth/components/AuthCard'
import { FormField } from '@/features/auth/components/FormField'
import { NativeSelect } from '@/features/households/components/NativeSelect'
import type { Diet } from '../api'
import { FOOD_TYPES, dietSchema, type DietValues } from '../schemas'
import { dietStrings as t } from '../strings'

const textareaClass =
  'min-h-24 w-full rounded-md border border-input bg-background px-3 py-2 text-base shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 md:text-sm'

const str = (v: string | number | null) => (v === null ? '' : String(v))

export function DietForm({
  diet,
  current,
  today,
  onSubmit,
  onCancel,
}: {
  diet?: Diet
  /** Open diet that a new one will close (only when creating). */
  current?: Diet
  today: string
  onSubmit: (values: DietValues) => Promise<unknown>
  onCancel: () => void
}) {
  const [error, setError] = useState<string>()
  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<DietValues>({
    resolver: zodResolver(dietSchema),
    defaultValues: diet
      ? {
          food_name: diet.food_name,
          brand: str(diet.brand),
          food_type: diet.food_type,
          daily_amount: str(diet.daily_amount),
          amount_unit: str(diet.amount_unit),
          meals_per_day: str(diet.meals_per_day),
          started_on: diet.started_on,
          ended_on: str(diet.ended_on),
          package_size: str(diet.package_size),
          package_unit: str(diet.package_unit),
          notes: str(diet.notes),
        }
      : {
          food_name: '',
          brand: '',
          food_type: 'dry',
          daily_amount: '',
          amount_unit: '',
          meals_per_day: '',
          started_on: today,
          ended_on: '',
          package_size: '',
          package_unit: '',
          notes: '',
        },
  })
  const startedOn = useWatch({ control, name: 'started_on' })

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
      aria-label={diet ? t.form.editTitle : t.form.newTitle}
      className="space-y-4 rounded-lg border p-4"
    >
      <h2 className="text-lg font-semibold">{diet ? t.form.editTitle : t.form.newTitle}</h2>
      <FormField
        id="diet-name"
        label={t.fields.food_name}
        error={errors.food_name}
        {...register('food_name')}
      />
      <FormField id="diet-brand" label={t.fields.brand} {...register('brand')} />
      <div className="space-y-2">
        <Label htmlFor="diet-type">{t.fields.food_type}</Label>
        <NativeSelect id="diet-type" {...register('food_type')}>
          {FOOD_TYPES.map((f) => (
            <option key={f} value={f}>
              {t.foodType[f]}
            </option>
          ))}
        </NativeSelect>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <FormField
          id="diet-amount"
          label={t.fields.daily_amount}
          inputMode="decimal"
          error={errors.daily_amount}
          {...register('daily_amount')}
        />
        <FormField id="diet-unit" label={t.fields.amount_unit} {...register('amount_unit')} />
      </div>
      <FormField
        id="diet-meals"
        label={t.fields.meals_per_day}
        inputMode="numeric"
        error={errors.meals_per_day}
        {...register('meals_per_day')}
      />
      <div className="grid grid-cols-2 gap-3">
        <FormField
          id="diet-package"
          label={t.fields.package_size}
          inputMode="decimal"
          error={errors.package_size}
          {...register('package_size')}
        />
        <FormField
          id="diet-package-unit"
          label={t.fields.package_unit}
          {...register('package_unit')}
        />
      </div>
      <FormField
        id="diet-start"
        label={t.fields.started_on}
        type="date"
        error={errors.started_on}
        {...register('started_on')}
      />
      {diet && (
        <FormField
          id="diet-end"
          label={t.fields.ended_on}
          type="date"
          error={errors.ended_on}
          {...register('ended_on')}
        />
      )}
      <div className="space-y-2">
        <Label htmlFor="diet-notes">{t.fields.notes}</Label>
        <textarea id="diet-notes" className={textareaClass} {...register('notes')} />
      </div>
      {!diet && current && /^\d{4}-\d{2}-\d{2}$/.test(startedOn) && (
        <p role="note" className="rounded-md bg-muted p-3 text-sm">
          {t.form.closesCurrent(
            current.food_name,
            format(parseISO(startedOn), "d 'de' MMMM yyyy", { locale: es }),
          )}
        </p>
      )}
      <FormError message={error} />
      <div className="flex gap-3">
        <Button type="button" variant="outline" className="flex-1" onClick={onCancel}>
          <X aria-hidden="true" />
          {t.form.cancel}
        </Button>
        <Button type="submit" className="flex-1" disabled={isSubmitting}>
          <Save aria-hidden="true" />
          {diet ? t.form.save : t.form.create}
        </Button>
      </div>
    </form>
  )
}
