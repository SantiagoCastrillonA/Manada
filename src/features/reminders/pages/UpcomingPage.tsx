import { CalendarClock, Plus } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Button } from '@/components/ui/button'
import { useSession } from '@/features/auth/session'
import { useActiveHousehold } from '@/features/households/active-household'
import { usePets } from '@/features/pets/api'
import { useCanEdit } from '@/features/pets/use-can-edit'
import { PushCard } from '@/features/push/PushCard'
import { useUpcomingReminders, type Reminder } from '../api'
import { ReminderForm } from '../components/ReminderForm'
import { ReminderItem } from '../components/ReminderItem'
import { reminderStrings as t } from '../strings'
import { effectiveAt, groupByDay } from '../utils'

export function UpcomingPage() {
  const { session } = useSession()
  const { active, households } = useActiveHousehold()
  const canEdit = useCanEdit()
  const query = useUpcomingReminders(session?.user.id)
  const pets = usePets(active?.id)
  // undefined = closed, null = creating, Reminder = editing
  const [editing, setEditing] = useState<Reminder | null | undefined>(undefined)

  const zones = useMemo(() => new Map(households.map((h) => [h.id, h.timezone])), [households])
  const groups = useMemo(
    () =>
      groupByDay(
        (query.data ?? []).map((r) => ({
          reminder: r,
          at: effectiveAt(r),
          tz: r.households?.timezone ?? zones.get(r.household_id) ?? 'UTC',
        })),
        new Date(),
      ),
    // query.data identity changes on refetch, which is when "now" should refresh too.
    [query.data, zones],
  )

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">{t.title}</h1>
      <PushCard hideWhenActive />
      {canEdit && active && editing === undefined && (
        <Button className="w-full sm:w-auto" onClick={() => setEditing(null)}>
          <Plus aria-hidden="true" />
          {t.add}
        </Button>
      )}
      {canEdit && active && editing !== undefined && (
        <ReminderForm
          // Remount per reminder so defaultValues follow the one being edited.
          key={editing?.id ?? 'new'}
          householdId={active.id}
          userId={session!.user.id}
          tz={active.timezone}
          pets={pets.data ?? []}
          reminder={editing ?? undefined}
          onClose={() => setEditing(undefined)}
        />
      )}

      {query.isPending ? (
        <p role="status" className="py-8 text-center text-muted-foreground">
          {t.loading}
        </p>
      ) : query.isError ? (
        <div role="alert" className="space-y-3 py-8 text-center">
          <p className="text-destructive">{t.loadError}</p>
          <Button variant="outline" onClick={() => query.refetch()}>
            {t.retry}
          </Button>
        </div>
      ) : groups.length === 0 ? (
        <div className="rounded-3xl neu-inset p-8 text-center">
          <CalendarClock
            className="mx-auto mb-2 size-10 text-muted-foreground"
            aria-hidden="true"
          />
          <p className="font-medium">{t.empty.title}</p>
          <p className="mt-1 text-sm text-muted-foreground">{t.empty.body}</p>
        </div>
      ) : (
        groups.map((g) => (
          <section key={`${g.key}|${g.label}`} aria-label={g.label} className="space-y-3">
            <h2 className="text-sm font-bold tracking-wide text-muted-foreground uppercase">
              {g.label}
            </h2>
            <ul className="space-y-3">
              {g.items.map(({ reminder: r, tz }) => (
                <li key={r.id} className="rounded-3xl neu-raised-sm p-4">
                  <ReminderItem
                    reminder={r}
                    tz={tz}
                    showHousehold={households.length > 1}
                    canEdit={canEdit && r.household_id === active?.id}
                    onEdit={() => setEditing(r)}
                  />
                </li>
              ))}
            </ul>
          </section>
        ))
      )}
    </div>
  )
}
