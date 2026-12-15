import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { FormField } from '@/features/auth/components/FormField'
import { usePet } from '@/features/pets/api'
import { NotesField, RecordForm } from '../shared/parts'
import { useSaver } from '../shared/use-saver'
import { recordStrings } from '../shared/records'
import { useSaveVaccination, type Vaccination } from '../api'
import { emptyVaccination, vaccinationSchema, type VaccinationValues } from '../schemas'
import { vaccinationStrings as t } from '../strings'
import { vaccineSuggestions } from '../suggestions'

const toForm = (v: Vaccination): VaccinationValues => ({
  vaccine_name: v.vaccine_name,
  applied_on: v.applied_on,
  next_due_on: v.next_due_on ?? '',
  batch_number: v.batch_number ?? '',
  vet_name: v.vet_name ?? '',
  clinic: v.clinic ?? '',
  notes: v.notes ?? '',
})

export function VaccinationForm({
  petId,
  vaccination,
  onDone,
}: {
  petId: string
  vaccination?: Vaccination
  onDone: () => void
}) {
  const pet = usePet(petId)
  const suggestions = pet.data ? vaccineSuggestions(pet.data.species) : []
  const mutation = useSaveVaccination(petId)
  const { error, save } = useSaver(onDone)
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<VaccinationValues>({
    resolver: zodResolver(vaccinationSchema),
    defaultValues: vaccination ? toForm(vaccination) : emptyVaccination(),
  })

  return (
    <RecordForm
      title={vaccination ? t.editTitle : t.newTitle}
      onSubmit={handleSubmit((values) =>
        save(() => mutation.mutateAsync({ id: vaccination?.id, values })),
      )}
      error={error}
      busy={isSubmitting}
      onCancel={onDone}
    >
      <FormField
        id="vaccine_name"
        label={t.fields.vaccine_name}
        list="vaccine-suggestions"
        autoComplete="off"
        error={errors.vaccine_name}
        {...register('vaccine_name')}
      />
      <datalist id="vaccine-suggestions">
        {suggestions.map((s) => (
          <option key={s} value={s} />
        ))}
      </datalist>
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
      <FormField id="batch_number" label={t.fields.batch_number} {...register('batch_number')} />
      <FormField id="vet_name" label={t.fields.vet_name} {...register('vet_name')} />
      <FormField id="clinic" label={t.fields.clinic} {...register('clinic')} />
      <NotesField id="notes" label={recordStrings.notes} {...register('notes')} />
    </RecordForm>
  )
}
