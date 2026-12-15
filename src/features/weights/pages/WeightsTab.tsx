import { tabIcons } from '@/features/pets/tab-icons'
import { lazy, Suspense } from 'react'
import type { TabProps } from '@/features/pets/types'
import { RecordTab } from '@/features/vaccinations/shared/parts'
import { formatDateOnly } from '@/features/vaccinations/shared/records'
import { useDeleteWeight, useWeights } from '../api'
import { WeightForm } from '../components/WeightForm'
import { weightStrings as t } from '../strings'

const WeightChart = lazy(() => import('../components/WeightChart'))

export function WeightsTab({ petId, canEdit }: TabProps) {
  const query = useWeights(petId)
  const del = useDeleteWeight(petId)
  return (
    <RecordTab
      query={query}
      canEdit={canEdit}
      addLabel={t.add}
      Icon={tabIcons.weights}
      emptyTitle={t.empty.title}
      emptyBody={t.empty.body}
      deleteConfirm={(w) => t.deleteConfirm(formatDateOnly(w.measured_on))}
      onDelete={(w) => del.mutateAsync(w.id)}
      renderForm={(w, close) => <WeightForm petId={petId} weight={w} onDone={close} />}
      before={
        (query.data?.length ?? 0) >= 2 && (
          <Suspense
            fallback={
              <p role="status" className="py-8 text-center text-muted-foreground">
                {t.chart.loading}
              </p>
            }
          >
            <WeightChart logs={query.data!} />
          </Suspense>
        )
      }
      renderItem={(w, controls) => (
        <>
          <p className="font-medium">{t.kg(w.weight_kg)}</p>
          <p className="text-sm text-muted-foreground">{formatDateOnly(w.measured_on)}</p>
          {w.notes && <p className="mt-1 text-sm whitespace-pre-line">{w.notes}</p>}
          {controls}
        </>
      )}
    />
  )
}
