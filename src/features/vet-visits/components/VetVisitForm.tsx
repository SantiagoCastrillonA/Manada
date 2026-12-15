import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { FormField } from '@/features/auth/components/FormField'
import { NotesField, RecordForm } from '@/features/vaccinations/shared/parts'
import { useSaver } from '@/features/vaccinations/shared/use-saver'
import { useSaveVetVisit, type VetVisit } from '../api'
import { emptyVetVisit, vetVisitSchema, type VetVisitValues } from '../schemas'
import { vetVisitStrings as t } from '../strings'

const toForm = (v: VetVisit): VetVisitValues => ({
  visited_on: v.visited_on,
  reason: v.reason,
  clinic: v.clinic ?? '',
  vet_name: v.vet_name ?? '',
  diagnosis: v.diagnosis ?? '',
  treatment: v.treatment ?? '',
  next_visit_on: v.next_visit_on ?? '',
  notes: v.notes ?? '',
})

export function VetVisitForm({
  petId,
  visit,
  onDone,
}: {
  petId: string
  visit?: VetVisit
  onDone: () => void
}) {
  const mutation = useSaveVetVisit(petId)
  const { error, save } = useSaver(onDone)
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<VetVisitValues>({
    resolver: zodResolver(vetVisitSchema),
    defaultValues: visit ? toForm(visit) : emptyVetVisit(),
  })

  return (
    <RecordForm
      title={visit ? t.editTitle : t.newTitle}
      onSubmit={handleSubmit((values) =>
        save(() => mutation.mutateAsync({ id: visit?.id, values })),
      )}
      error={error}
      busy={isSubmitting}
      onCancel={onDone}
    >
      <FormField
        id="visited_on"
        type="date"
        label={t.fields.visited_on}
        error={errors.visited_on}
        {...register('visited_on')}
      />
      <FormField
        id="reason"
        label={t.fields.reason}
        error={errors.reason}
        {...register('reason')}
      />
      <FormField id="clinic" label={t.fields.clinic} {...register('clinic')} />
      <FormField id="vet_name" label={t.fields.vet_name} {...register('vet_name')} />
      <NotesField id="diagnosis" label={t.fields.diagnosis} {...register('diagnosis')} />
      <NotesField id="treatment" label={t.fields.treatment} {...register('treatment')} />
      <FormField
        id="next_visit_on"
        type="date"
        label={t.fields.next_visit_on}
        error={errors.next_visit_on}
        {...register('next_visit_on')}
      />
      <NotesField id="notes" {...register('notes')} />
    </RecordForm>
  )
}
