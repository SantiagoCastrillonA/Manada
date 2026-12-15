import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { FormField } from '@/features/auth/components/FormField'
import { NativeSelect } from '@/features/households/components/NativeSelect'
import { Label } from '@/components/ui/label'
import { NotesField, RecordForm } from '@/features/vaccinations/shared/parts'
import { useSaver } from '@/features/vaccinations/shared/use-saver'
import { useSaveDeworming, type Deworming } from '../api'
import { DEWORMING_KINDS, dewormingSchema, emptyDeworming, type DewormingValues } from '../schemas'
import { dewormingStrings as t } from '../strings'

const toForm = (d: Deworming): DewormingValues => ({
  kind: d.kind,
  product: d.product,
  applied_on: d.applied_on,
  next_due_on: d.next_due_on ?? '',
  notes: d.notes ?? '',
})

export function DewormingForm({
  petId,
  deworming,
  onDone,
}: {
  petId: string
  deworming?: Deworming
  onDone: () => void
}) {
  const mutation = useSaveDeworming(petId)
  const { error, save } = useSaver(onDone)
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<DewormingValues>({
    resolver: zodResolver(dewormingSchema),
    defaultValues: deworming ? toForm(deworming) : emptyDeworming(),
  })

  return (
    <RecordForm
      title={deworming ? t.editTitle : t.newTitle}
      onSubmit={handleSubmit((values) =>
        save(() => mutation.mutateAsync({ id: deworming?.id, values })),
      )}
      error={error}
      busy={isSubmitting}
      onCancel={onDone}
    >
      <div className="space-y-2">
        <Label htmlFor="kind">{t.fields.kind}</Label>
        <NativeSelect id="kind" {...register('kind')}>
          {DEWORMING_KINDS.map((k) => (
            <option key={k} value={k}>
              {t.kind[k]}
            </option>
          ))}
        </NativeSelect>
      </div>
      <FormField
        id="product"
        label={t.fields.product}
        error={errors.product}
        {...register('product')}
      />
      <FormField
        id="applied_on"
        type="date"
        label={t.fields.applied_on}
        error={errors.applied_on}
        {...register('applied_on')}
      />
      <FormField
        id="next_due_on"
        type="date"
        label={t.fields.next_due_on}
        error={errors.next_due_on}
        {...register('next_due_on')}
      />
      <NotesField id="notes" {...register('notes')} />
    </RecordForm>
  )
}
