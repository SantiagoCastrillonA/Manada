import { AlarmClock, Check, PawPrint } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import { Button } from '@/components/ui/button'
import { useSession } from '@/features/auth/session'
import { formatInTimeZone } from 'date-fns-tz'
import { es } from 'date-fns/locale'
import {
  giveDoseFromReminder,
  myDisplayName,
  snoozeReminder,
  useReminder,
  type Reminder,
} from '../api'
import { reminderStrings as t } from '../strings'

type Result = { kind: 'ok' | 'info' | 'error'; message: string }

export function ReminderActionPage() {
  const { reminderId } = useParams()
  const { session } = useSession()
  const reminder = useReminder(reminderId)
  const qc = useQueryClient()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [params] = useSearchParams()
  // Read once: the notification button the user already tapped runs a single time.
  const [initialAction] = useState(() => params.get('action'))
  const started = useRef(false)
  const [busy, setBusy] = useState(false)
  const [result, setResult] = useState<Result>()

  async function run(action: 'given' | 'snooze', r: Reminder) {
    setBusy(true)
    try {
      if (action === 'snooze') {
        const until = await snoozeReminder(r.id)
        const tz = r.households?.timezone ?? 'UTC'
        setResult({
          kind: 'ok',
          message: t.action.snoozed(formatInTimeZone(until, tz, 'HH:mm', { locale: es })),
        })
      } else {
        const d = await giveDoseFromReminder(r)
        if (d.type === 'duplicate') {
          setResult({
            kind: 'info',
            message: t.action.duplicate(d.name ?? t.action.someone, d.minutes),
          })
        } else {
          const name = (await myDisplayName(session!.user.id)) ?? t.action.you
          setResult({ kind: 'ok', message: t.action.logged(name) })
          void qc.invalidateQueries({ queryKey: ['medication-logs', r.pet_id] })
        }
      }
      void qc.invalidateQueries({ queryKey: ['reminders'] })
    } catch (e) {
      setResult({ kind: 'error', message: e instanceof Error ? e.message : t.errors.generic })
    } finally {
      setBusy(false)
    }
  }

  const data = reminder.data
  useEffect(() => {
    if (started.current || !data || !session) return
    started.current = true
    if (initialAction !== 'given' && initialAction !== 'snooze') return
    // Drop the param first so a reload does not repeat the action.
    void navigate(pathname, { replace: true })
    if (initialAction === 'given' && data.source_type !== 'medication') return
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-shot, guarded by `started`
    void run(initialAction, data)
    // eslint-disable-next-line react-hooks/exhaustive-deps -- runs once per load
  }, [data, session])

  if (reminder.isPending)
    return (
      <p role="status" className="m-auto text-muted-foreground">
        {t.loading}
      </p>
    )
  if (!data)
    return (
      <div className="m-auto space-y-3 text-center">
        <p role="alert">{reminder.isError ? t.loadError : t.action.notFound}</p>
        <Button asChild>
          <Link to="/proximos">{t.action.toUpcoming}</Link>
        </Button>
      </div>
    )

  const tz = data.households?.timezone ?? 'UTC'
  const when = formatInTimeZone(data.last_sent_at ?? data.next_at, tz, 'HH:mm')
  return (
    <div className="space-y-4">
      <div className="space-y-1 rounded-3xl neu-raised p-5">
        <h1 className="text-2xl font-bold">{data.title}</h1>
        <p className="text-muted-foreground">{data.pets?.name}</p>
        <p className="text-sm text-muted-foreground">{t.action.reminderAt(when)}</p>
      </div>

      <div aria-live="polite">
        {busy && (
          <p role="status" className="text-center text-muted-foreground">
            {t.action.working}
          </p>
        )}
        {result && (
          <p
            role={result.kind === 'error' ? 'alert' : 'status'}
            className={`rounded-2xl neu-inset p-4 text-center font-medium ${result.kind === 'error' ? 'text-destructive' : ''}`}
          >
            {result.message}
          </p>
        )}
      </div>

      <div className="space-y-3">
        {data.source_type === 'medication' && (
          <Button size="lg" className="w-full" disabled={busy} onClick={() => run('given', data)}>
            <Check aria-hidden="true" />
            {t.action.given}
          </Button>
        )}
        <Button
          size="lg"
          variant="outline"
          className="w-full"
          disabled={busy}
          onClick={() => run('snooze', data)}
        >
          <AlarmClock aria-hidden="true" />
          {t.action.snooze}
        </Button>
        <Button asChild size="lg" variant="outline" className="w-full">
          <Link to={`/mascotas/${data.pet_id}`}>
            <PawPrint aria-hidden="true" />
            {t.seePet}
          </Link>
        </Button>
      </div>
    </div>
  )
}
