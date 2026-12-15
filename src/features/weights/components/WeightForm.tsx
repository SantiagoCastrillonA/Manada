import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { FormField } from '@/features/auth/components/FormField'
import { NotesField, RecordForm } from '@/features/vaccinations/shared/parts'
import { useSaver } from '@/features/vaccinations/shared/use-saver'
import { useSaveWeight, type WeightLog } from '../api'
import { emptyWeight, weightSchema, type WeightValues } from '../schemas'
import { weightStrings as t } from '../strings'

export function WeightForm({
  petId,
  weight,
  onDone,
}: {
  petId: string
  weight?: WeightLog
  onDone: () => void
}) {
  const mutation = useSaveWeight(petId)
  const { error, save } = useSaver(onDone)
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<WeightValues>({
    resolver: zodResolver(weightSchema),
    defaultValues: weight
      ? {
          weight_kg: String(weight.weight_kg),
          measured_on: weight.measured_on,
          notes: weight.notes ?? '',
        }
      : emptyWeight(),
  })

  return (
    <RecordForm
      title={weight ? t.editTitle : t.newTitle}
      onSubmit={handleSubmit((values) =>
        save(() => mutation.mutateAsync({ id: weight?.id, values })),
      )}
      error={error}
      busy={isSubmitting}
      onCancel={onDone}
    >
      <FormField
        id="weight_kg"
        type="text"
        inputMode="decimal"
        label={t.fields.weight_kg}
        error={errors.weight_kg}
        {...register('weight_kg')}
      />
      <FormField
        id="measured_on"
        type="date"
        label={t.fields.measured_on}
        error={errors.measured_on}
        {...register('measured_on')}
      />
      <NotesField id="notes" {...register('notes')} />
    </RecordForm>
  )
}
