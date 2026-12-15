import { addHours } from 'date-fns'
import { Save, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { FormError } from '@/features/auth/components/AuthCard'
import { FormField } from '@/features/auth/components/FormField'
import { NativeSelect } from '@/features/households/components/NativeSelect'
import type { Pet } from '@/features/pets/api'
import { toInputValue } from '@/features/medications/datetime'
import { useCreateReminder, useUpdateReminder, type Reminder } from '../api'
import { makeReminderSchema, toFormValues, type ReminderValues } from '../schemas'
import { reminderStrings as t } from '../strings'
import { FORM_UNITS, parseRecurrence } from '../utils'

const textareaClass = 'min-h-24 w-full neu-field px-4 py-2 text-base outline-none md:text-sm'

type Props = {
  householdId: string
  userId: string
  tz: string
  pets: Pet[]
  reminder?: Reminder
  onClose: () => void
}

export function ReminderForm({ householdId, userId, tz, pets, reminder, onClose }: Props) {
  const [error, setError] = useState<string>()
  const create = useCreateReminder(householdId, userId, tz)
  const update = useUpdateReminder(reminder?.id ?? '', tz)
  const schema = useMemo(() => makeReminderSchema(tz), [tz])
  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<ReminderValues>({
    resolver: zodResolver(schema),
    defaultValues: reminder
      ? toFormValues(reminder, parseRecurrence(reminder.recurrence), tz)
      : {
          pet_id: pets[0]?.id ?? '',
          title: '',
          body: '',
          at: toInputValue(addHours(new Date(), 1).toISOString(), tz),
          repeat: 'none',
          every: '1',
          unit: 'day',
          ends_on: '',
        },
  })
  const repeat = useWatch({ control, name: 'repeat' })
  const title = reminder ? t.form.editTitle : t.form.newTitle

  return (
    <form
      onSubmit={handleSubmit(async (v) => {
        setError(undefined)
        try {
          await (reminder ? update.mutateAsync(v) : create.mutateAsync(v))
          onClose()
        } catch (e) {
          setError(e instanceof Error ? e.message : t.errors.generic)
        }
      })}
      noValidate
      aria-label={title}
      className="space-y-4 rounded-3xl neu-raised p-5"
    >
      <h2 className="text-lg font-semibold">{title}</h2>
      <div className="space-y-2">
        <Label htmlFor="rem-pet">{t.fields.pet}</Label>
        <NativeSelect
          id="rem-pet"
          aria-invalid={errors.pet_id ? true : undefined}
          aria-describedby={errors.pet_id ? 'rem-pet-error' : undefined}
          {...register('pet_id')}
        >
          {pets.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </NativeSelect>
        {errors.pet_id && (
          <p id="rem-pet-error" role="alert" className="text-sm text-destructive">
            {errors.pet_id.message}
          </p>
        )}
      </div>
      <FormField
        id="rem-title"
        label={t.fields.title}
        error={errors.title}
        {...register('title')}
      />
      <div className="space-y-2">
        <Label htmlFor="rem-body">{t.fields.body}</Label>
        <textarea id="rem-body" className={textareaClass} {...register('body')} />
      </div>
      <FormField
        id="rem-at"
        label={t.fields.at}
        type="datetime-local"
        error={errors.at}
        {...register('at')}
      />
      <div className="space-y-2">
        <Label htmlFor="rem-repeat">{t.fields.repeat}</Label>
        <NativeSelect id="rem-repeat" {...register('repeat')}>
          <option value="none">{t.repeat.none}</option>
          <option value="every">{t.repeat.every}</option>
        </NativeSelect>
      </div>
      {repeat === 'every' && (
        <>
          <div className="grid grid-cols-2 gap-3">
            <FormField
              id="rem-every"
              label={t.fields.every}
              inputMode="numeric"
              error={errors.every}
              {...register('every')}
            />
            <div className="space-y-2">
              <Label htmlFor="rem-unit">{t.fields.unit}</Label>
              <NativeSelect id="rem-unit" {...register('unit')}>
                {FORM_UNITS.map((u) => (
                  <option key={u} value={u}>
                    {t.units[u]}
                  </option>
                ))}
              </NativeSelect>
            </div>
          </div>
          <FormField
            id="rem-ends"
            label={t.fields.endsOn}
            type="date"
            error={errors.ends_on}
            {...register('ends_on')}
          />
        </>
      )}
      <FormError message={error} />
      <div className="flex gap-3">
        <Button type="button" variant="outline" className="flex-1" onClick={onClose}>
          <X aria-hidden="true" />
          {t.form.cancel}
        </Button>
        <Button type="submit" className="flex-1" disabled={isSubmitting}>
          <Save aria-hidden="true" />
          {reminder ? t.form.save : t.form.create}
        </Button>
      </div>
    </form>
  )
}
