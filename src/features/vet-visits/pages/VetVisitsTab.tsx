import { tabIcons } from '@/features/pets/tab-icons'
import { useState } from 'react'
import type { TabProps } from '@/features/pets/types'
import { DueLabel, RecordTab } from '@/features/vaccinations/shared/parts'
import { formatDateOnly, recordStrings } from '@/features/vaccinations/shared/records'
import { useDeleteVetVisit, useVetVisits, type VetVisit } from '../api'
import { VetVisitForm } from '../components/VetVisitForm'
import { vetVisitStrings as t } from '../strings'

function VisitDetails({ v }: { v: VetVisit }) {
  const rows: [string, string | null][] = [
    [t.labels.clinic, v.clinic],
    [t.labels.vet, v.vet_name],
    [t.labels.diagnosis, v.diagnosis],
    [t.labels.treatment, v.treatment],
    [recordStrings.notes, v.notes],
  ]
  return (
    <dl className="mt-2 space-y-2 text-sm">
      {rows.map(([label, value]) =>
        value ? (
          <div key={label}>
            <dt className="font-medium">{label}</dt>
            <dd className="whitespace-pre-line text-muted-foreground">{value}</dd>
          </div>
        ) : null,
      )}
    </dl>
  )
}

export function VetVisitsTab({ petId, canEdit }: TabProps) {
  const query = useVetVisits(petId)
  const del = useDeleteVetVisit(petId)
  const [open, setOpen] = useState<string>()
  return (
    <RecordTab
      query={query}
      canEdit={canEdit}
      addLabel={t.add}
      Icon={tabIcons.visits}
      emptyTitle={t.empty.title}
      emptyBody={t.empty.body}
      deleteConfirm={(v) => t.deleteConfirm(v.reason)}
      onDelete={(v) => del.mutateAsync(v.id)}
      renderForm={(v, close) => <VetVisitForm petId={petId} visit={v} onDone={close} />}
      renderItem={(v, controls) => {
        const expanded = open === v.id
        return (
          <>
            <button
              type="button"
              aria-expanded={expanded}
              aria-controls={`visit-${v.id}`}
              onClick={() => setOpen(expanded ? undefined : v.id)}
              className="flex min-h-11 w-full flex-col items-start text-left"
            >
              <span className="font-medium">{v.reason}</span>
              <span className="text-sm text-muted-foreground">{formatDateOnly(v.visited_on)}</span>
            </button>
            <div id={`visit-${v.id}`} hidden={!expanded}>
              <VisitDetails v={v} />
            </div>
            <DueLabel date={v.next_visit_on} label={t.nextVisit} />
            {controls}
          </>
        )
      }}
    />
  )
}
