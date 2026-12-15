import { Bone, Plus } from 'lucide-react'
import { useState } from 'react'
import { formatInTimeZone } from 'date-fns-tz'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { useActiveHousehold } from '@/features/households/active-household'
import type { TabProps } from '@/features/pets/types'
import { useCreateDiet, useDiets, useUpdateDiet, type Diet } from '../api'
import { DietCard } from '../components/DietCard'
import { DietForm } from '../components/DietForm'
import { dietStrings as t } from '../strings'

export function DietsTab({ petId, canEdit }: TabProps) {
  const tz = useActiveHousehold().active?.timezone ?? 'UTC'
  const diets = useDiets(petId)
  const create = useCreateDiet(petId)
  const update = useUpdateDiet(petId)
  const [editing, setEditing] = useState<Diet | 'new' | null>(null)

  if (diets.isPending)
    return (
      <p role="status" className="py-8 text-center text-muted-foreground">
        {t.loading}
      </p>
    )
  if (diets.isError)
    return (
      <p role="alert" className="py-8 text-center text-destructive">
        {t.loadError}
      </p>
    )

  const today = formatInTimeZone(new Date(), tz, 'yyyy-MM-dd') // date columns: no conversion, just "today" in the household zone
  // Newest first: the first open diet is the current one.
  const open = diets.data.filter((d) => !d.ended_on)
  const current = open[0]
  const history = diets.data.filter((d) => d !== current)

  const card = (d: Diet, isCurrent: boolean) => (
    <DietCard
      key={d.id}
      diet={d}
      petId={petId}
      today={today}
      canEdit={canEdit}
      isCurrent={isCurrent}
      onEdit={() => setEditing(d)}
    />
  )

  return (
    <div className="space-y-6">
      {editing ? (
        <DietForm
          key={editing === 'new' ? 'new' : editing.id}
          diet={editing === 'new' ? undefined : editing}
          current={current}
          today={today}
          onCancel={() => setEditing(null)}
          onSubmit={async (values) => {
            if (editing === 'new')
              await create.mutateAsync({ values, closeIds: open.map((d) => d.id) })
            else await update.mutateAsync({ id: editing.id, values })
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
      {diets.data.length === 0 && (
        <div className="py-8 text-center text-muted-foreground">
          <Bone className="mx-auto mb-2 size-10" aria-hidden="true" />
          <p>{t.empty}</p>
        </div>
      )}
      {current && (
        <section aria-labelledby="diet-current" className="space-y-3">
          <h2 id="diet-current" className="text-lg font-semibold">
            {t.current}
          </h2>
          <ul>{card(current, true)}</ul>
        </section>
      )}
      {history.length > 0 && (
        <section aria-labelledby="diet-history" className="space-y-3">
          <h2 id="diet-history" className="text-lg font-semibold">
            {t.history}
          </h2>
          <ul className="space-y-3">{history.map((d) => card(d, false))}</ul>
        </section>
      )}
    </div>
  )
}
