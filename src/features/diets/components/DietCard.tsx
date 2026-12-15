import { Check, Pencil, Trash2 } from 'lucide-react'
import { format, parseISO } from 'date-fns'
import { es } from 'date-fns/locale'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { useDeleteDiet, useUpdateDiet, type Diet } from '../api'
import { runoutDate } from '../runout'
import { dietStrings as t } from '../strings'

const day = (d: string) => format(parseISO(d), 'd MMM yyyy', { locale: es })
const withUnit = (n: number, u: string | null) => `${n} ${u ?? ''}`.trim()

export function DietCard({
  diet,
  petId,
  today,
  canEdit,
  isCurrent,
  onEdit,
}: {
  diet: Diet
  petId: string
  today: string
  canEdit: boolean
  isCurrent: boolean
  onEdit: () => void
}) {
  const update = useUpdateDiet(petId)
  const remove = useDeleteDiet(petId)
  const runout = isCurrent ? runoutDate(diet) : null
  const onError = (e: Error) => toast.error(e.message)

  const details = [
    t.foodType[diet.food_type],
    diet.brand,
    diet.daily_amount !== null && t.summary.perDay(withUnit(diet.daily_amount, diet.amount_unit)),
    diet.meals_per_day !== null && t.summary.meals(diet.meals_per_day),
    diet.package_size !== null && t.summary.package(withUnit(diet.package_size, diet.package_unit)),
  ].filter(Boolean)

  return (
    <li className="space-y-3 rounded-3xl neu-raised-sm p-5">
      <div>
        <h3 className="text-lg font-semibold">{diet.food_name}</h3>
        <p className="text-sm text-muted-foreground">{details.join(' · ')}</p>
        <p className="text-sm text-muted-foreground">
          {t.summary.since} {day(diet.started_on)}
          {diet.ended_on && ` ${t.summary.until} ${day(diet.ended_on)}`}
        </p>
        {runout && (
          <p className="mt-1 text-sm font-medium">
            {t.summary.runout(format(runout, "d 'de' MMMM yyyy", { locale: es }))}
          </p>
        )}
        {diet.notes && <p className="mt-1 whitespace-pre-wrap">{diet.notes}</p>}
      </div>
      {canEdit && (
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={onEdit}>
            <Pencil aria-hidden="true" />
            {t.actions.edit}
          </Button>
          {!diet.ended_on && (
            <Button
              variant="outline"
              disabled={update.isPending}
              onClick={() => {
                if (!window.confirm(t.actions.finishConfirm(diet.food_name))) return
                update.mutate(
                  { id: diet.id, ended_on: today },
                  { onSuccess: () => toast.success(t.actions.finished), onError },
                )
              }}
            >
              <Check aria-hidden="true" />
              {t.actions.finish}
            </Button>
          )}
          <Button
            variant="outline"
            className="text-destructive"
            disabled={remove.isPending}
            onClick={() => {
              if (!window.confirm(t.actions.deleteConfirm(diet.food_name))) return
              remove.mutate(diet.id, { onSuccess: () => toast.success(t.actions.deleted), onError })
            }}
          >
            <Trash2 aria-hidden="true" />
            {t.actions.delete}
          </Button>
        </div>
      )}
    </li>
  )
}
