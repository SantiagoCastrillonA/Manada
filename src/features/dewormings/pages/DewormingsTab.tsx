import { tabIcons } from '@/features/pets/tab-icons'
import type { TabProps } from '@/features/pets/types'
import { DueLabel, RecordTab } from '@/features/vaccinations/shared/parts'
import { formatDateOnly } from '@/features/vaccinations/shared/records'
import { useDeleteDeworming, useDewormings } from '../api'
import { DewormingForm } from '../components/DewormingForm'
import { dewormingStrings as t } from '../strings'

export function DewormingsTab({ petId, canEdit }: TabProps) {
  const query = useDewormings(petId)
  const del = useDeleteDeworming(petId)
  return (
    <RecordTab
      query={query}
      canEdit={canEdit}
      addLabel={t.add}
      Icon={tabIcons.dewormings}
      emptyTitle={t.empty.title}
      emptyBody={t.empty.body}
      deleteConfirm={(d) => t.deleteConfirm(d.product)}
      onDelete={(d) => del.mutateAsync(d.id)}
      renderForm={(d, close) => <DewormingForm petId={petId} deworming={d} onDone={close} />}
      renderItem={(d, controls) => (
        <>
          <h3 className="font-medium">
            {d.product}{' '}
            <span className="text-sm font-normal text-muted-foreground">({t.kind[d.kind]})</span>
          </h3>
          <p className="text-sm text-muted-foreground">
            {t.applied}: {formatDateOnly(d.applied_on)}
          </p>
          <DueLabel date={d.next_due_on} />
          {d.notes && <p className="mt-1 text-sm whitespace-pre-line">{d.notes}</p>}
          {controls}
        </>
      )}
    />
  )
}
