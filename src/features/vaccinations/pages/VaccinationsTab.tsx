import { tabIcons } from '@/features/pets/tab-icons'
import { VaccinationDocuments } from '@/features/documents/components/VaccinationDocuments'
import type { TabProps } from '@/features/pets/types'
import { DueLabel, RecordTab } from '../shared/parts'
import { formatDateOnly } from '../shared/records'
import { useDeleteVaccination, useVaccinations } from '../api'
import { VaccinationForm } from '../components/VaccinationForm'
import { vaccinationStrings as t } from '../strings'

export function VaccinationsTab({ petId, canEdit }: TabProps) {
  const query = useVaccinations(petId)
  const del = useDeleteVaccination(petId)
  return (
    <RecordTab
      query={query}
      canEdit={canEdit}
      addLabel={t.add}
      Icon={tabIcons.vaccinations}
      emptyTitle={t.empty.title}
      emptyBody={t.empty.body}
      deleteConfirm={(v) => t.deleteConfirm(v.vaccine_name)}
      onDelete={(v) => del.mutateAsync(v.id)}
      renderForm={(v, close) => <VaccinationForm petId={petId} vaccination={v} onDone={close} />}
      renderItem={(v, controls) => (
        <>
          <h3 className="font-medium">{v.vaccine_name}</h3>
          <p className="text-sm text-muted-foreground">
            {t.applied}: {formatDateOnly(v.applied_on)}
          </p>
          <DueLabel date={v.next_due_on} />
          <p className="text-sm text-muted-foreground">
            {[v.batch_number && `${t.batch}: ${v.batch_number}`, v.vet_name, v.clinic]
              .filter(Boolean)
              .join(' · ')}
          </p>
          {v.notes && <p className="mt-1 text-sm whitespace-pre-line">{v.notes}</p>}
          <VaccinationDocuments petId={petId} vaccinationId={v.id} canEdit={canEdit} />
          {controls}
        </>
      )}
    />
  )
}
