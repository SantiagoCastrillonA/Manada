import { Pill, Plus } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { useSession } from '@/features/auth/session'
import { useActiveHousehold } from '@/features/households/active-household'
import type { TabProps } from '@/features/pets/types'
import {
  useCreateMedication,
  useMedicationLogs,
  useMedications,
  useUpdateMedication,
  type Medication,
} from '../api'
import { MedicationCard } from '../components/MedicationCard'
import { MedicationForm } from '../components/MedicationForm'
import { isFinished } from '../dose-guard'
import { medStrings as t } from '../strings'

export function MedicationsTab({ petId, canEdit }: TabProps) {
  const tz = useActiveHousehold().active?.timezone ?? 'UTC'
  const userId = useSession().session?.user.id
  const meds = useMedications(petId)
  const logs = useMedicationLogs(petId)
  const create = useCreateMedication(petId)
  const update = useUpdateMedication(petId)
  const [editing, setEditing] = useState<Medication | 'new' | null>(null)

  if (meds.isPending)
    return (
      <p role="status" className="py-8 text-center text-muted-foreground">
        {t.loading}
      </p>
    )
  if (meds.isError)
    return (
      <p role="alert" className="py-8 text-center text-destructive">
        {t.loadError}
      </p>
    )

  const now = new Date()
  const active = meds.data.filter((m) => !isFinished(m, now))
  const finished = meds.data.filter((m) => isFinished(m, now))
  const logsOf = (id: string) => (logs.data ?? []).filter((l) => l.medication_id === id)

  const renderList = (list: Medication[], isFinishedList: boolean) => (
    <ul className="space-y-3">
      {list.map((m) => (
        <MedicationCard
          key={m.id}
          med={m}
          logs={logsOf(m.id)}
          petId={petId}
          tz={tz}
          canEdit={canEdit}
          finished={isFinishedList}
          userId={userId}
          onEdit={() => setEditing(m)}
        />
      ))}
    </ul>
  )

  return (
    <div className="space-y-6">
      {editing ? (
        <MedicationForm
          key={editing === 'new' ? 'new' : editing.id}
          medication={editing === 'new' ? undefined : editing}
          tz={tz}
          onCancel={() => setEditing(null)}
          onSubmit={async (values) => {
            if (editing === 'new') await create.mutateAsync({ values, tz })
            else await update.mutateAsync({ id: editing.id, values, tz })
            toast.success(editing === 'new' ? t.form.created : t.form.saved)
            setEditing(null)
          }}
        />
      ) : (
        canEdit && (
          <Button className="w-full" onClick={() => setEditing('new')}>
            <Plus aria-hidden="true" />
            {t.add}
          </Button>
        )
      )}
      {meds.data.length === 0 && (
        <div className="py-8 text-center text-muted-foreground">
          <Pill className="mx-auto mb-2 size-10" aria-hidden="true" />
          <p>{t.empty}</p>
        </div>
      )}
      {active.length > 0 && (
        <section aria-labelledby="meds-active" className="space-y-3">
          <h2 id="meds-active" className="text-lg font-semibold">
            {t.active}
          </h2>
          {renderList(active, false)}
        </section>
      )}
      {finished.length > 0 && (
        <section aria-labelledby="meds-finished" className="space-y-3">
          <h2 id="meds-finished" className="text-lg font-semibold">
            {t.finished}
          </h2>
          {renderList(finished, true)}
        </section>
      )}
    </div>
  )
}
