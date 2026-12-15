import { Bell, Pencil, Repeat, Trash2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { tabIcons } from '@/features/pets/tab-icons'
import { useDeleteReminder, type Reminder } from '../api'
import { reminderStrings as t } from '../strings'
import { describeRecurrence, formatTime, parseRecurrence, petLink } from '../utils'

const kindIcons = {
  vaccine: tabIcons.vaccinations,
  deworming: tabIcons.dewormings,
  medication: tabIcons.medications,
  vet_appointment: tabIcons.visits,
  food_restock: tabIcons.diets,
  grooming: Bell,
  custom: Bell,
}

export function ReminderItem({
  reminder: r,
  tz,
  showHousehold,
  canEdit,
  onEdit,
}: {
  reminder: Reminder
  tz: string
  showHousehold: boolean
  canEdit: boolean
  onEdit: () => void
}) {
  const remove = useDeleteReminder()
  const Icon = kindIcons[r.kind]
  const recurrence = parseRecurrence(r.recurrence)
  const manual = r.source_type === null

  return (
    <div className="flex gap-3">
      <span className="neu-inset flex size-11 shrink-0 items-center justify-center rounded-2xl">
        <Icon className="size-5 text-ring" aria-hidden="true" />
      </span>
      <div className="min-w-0 flex-1 space-y-1">
        <p className="font-semibold">{r.title}</p>
        <p className="text-sm text-muted-foreground">
          {r.pets?.name}
          {showHousehold && r.households && ` · ${r.households.name}`}
        </p>
        <p className="flex flex-wrap items-center gap-2 text-sm">
          <span className="font-medium">
            {r.snoozed_until
              ? t.snoozedUntil(formatTime(r.snoozed_until, tz))
              : formatTime(r.next_at, tz)}
          </span>
          {recurrence && (
            <span className="inline-flex items-center gap-1 rounded-full neu-inset px-2 py-0.5 text-xs text-muted-foreground">
              <Repeat className="size-3" aria-hidden="true" />
              {describeRecurrence(recurrence)}
            </span>
          )}
        </p>
        {!manual && (
          <p className="text-sm text-muted-foreground">
            {t.generated}.{' '}
            <Link to={petLink(r.pet_id, r.source_type)} className="font-medium text-ring underline">
              {t.seePet}
            </Link>
          </p>
        )}
        {manual && canEdit && (
          <div className="flex gap-2 pt-1">
            <Button size="sm" variant="outline" onClick={onEdit}>
              <Pencil aria-hidden="true" />
              {t.edit}
            </Button>
            <Button
              size="sm"
              variant="outline"
              disabled={remove.isPending}
              onClick={() => {
                if (window.confirm(t.deleteConfirm(r.title)))
                  remove.mutate(r.id, {
                    onSuccess: () => toast.success(t.deleted),
                    onError: (e) => toast.error(e.message),
                  })
              }}
            >
              <Trash2 aria-hidden="true" />
              {t.delete}
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}
