import { Check, Pencil, Pill, Save, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { formatDistanceToNow } from 'date-fns'
import { es } from 'date-fns/locale'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { FormError } from '@/features/auth/components/AuthCard'
import { FormField } from '@/features/auth/components/FormField'
import { NativeSelect } from '@/features/households/components/NativeSelect'
import {
  useCreateLog,
  useDeleteLog,
  useDeleteMedication,
  useUpdateMedication,
  type Medication,
  type MedicationLog,
  type MedLogStatus,
} from '../api'
import { formatDateTime, fromInputValue, toInputValue } from '../datetime'
import { needsDoseConfirmation } from '../dose-guard'
import { medStrings as t } from '../strings'

type Props = {
  med: Medication
  logs: MedicationLog[] // newest first
  petId: string
  tz: string
  canEdit: boolean
  finished: boolean
  userId: string | undefined
  onEdit: () => void
}

const who = (l: MedicationLog) => l.profiles?.display_name ?? t.dose.someone

export function MedicationCard({ med, logs, petId, tz, canEdit, finished, userId, onEdit }: Props) {
  const [showForm, setShowForm] = useState(false)
  const [showHistory, setShowHistory] = useState(false)
  const update = useUpdateMedication(petId)
  const remove = useDeleteMedication(petId)
  const deleteLog = useDeleteLog(petId)
  const lastGiven = logs.find((l) => l.status === 'given')

  const details = [
    med.dose_amount !== null && `${med.dose_amount} ${med.dose_unit ?? ''}`.trim(),
    med.route,
    med.schedule_type === 'interval' && med.interval_hours
      ? t.summary.every(med.interval_hours)
      : t.schedule[med.schedule_type],
  ].filter(Boolean)

  const onError = (e: Error) => toast.error(e.message)

  return (
    <li className="space-y-3 rounded-3xl neu-raised-sm p-5">
      <div>
        <h3 className="text-lg font-semibold">{med.name}</h3>
        <p className="text-sm text-muted-foreground">{details.join(' · ')}</p>
        <p className="text-sm text-muted-foreground">
          {t.summary.from} {formatDateTime(med.starts_at, tz)}
          {med.ends_at && ` ${t.summary.until} ${formatDateTime(med.ends_at, tz)}`}
        </p>
        {med.prescribed_by && (
          <p className="text-sm text-muted-foreground">
            {t.summary.prescribedBy(med.prescribed_by)}
          </p>
        )}
        {med.instructions && <p className="mt-1 whitespace-pre-wrap">{med.instructions}</p>}
      </div>
      <p className="text-sm">
        {lastGiven
          ? t.dose.last(
              formatDistanceToNow(new Date(lastGiven.given_at), { addSuffix: true, locale: es }),
              who(lastGiven),
            )
          : t.dose.noneYet}
      </p>

      <div className="flex flex-wrap gap-2">
        {!finished && (
          <Button
            variant="secondary"
            aria-expanded={showForm}
            onClick={() => setShowForm((v) => !v)}
          >
            <Pill aria-hidden="true" />
            {t.dose.register}
          </Button>
        )}
        {logs.length > 0 && (
          <Button
            variant="outline"
            aria-expanded={showHistory}
            onClick={() => setShowHistory((v) => !v)}
          >
            {showHistory ? t.dose.hideHistory : t.dose.history}
          </Button>
        )}
        {canEdit && (
          <>
            <Button variant="outline" onClick={onEdit}>
              <Pencil aria-hidden="true" />
              {t.actions.edit}
            </Button>
            {!finished && (
              <Button
                variant="outline"
                disabled={update.isPending}
                onClick={() => {
                  if (!window.confirm(t.actions.finishConfirm(med.name))) return
                  update.mutate(
                    { id: med.id, active: false },
                    { onSuccess: () => toast.success(t.actions.finishedToast), onError },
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
                if (!window.confirm(t.actions.deleteConfirm(med.name))) return
                remove.mutate(med.id, {
                  onSuccess: () => toast.success(t.actions.deleted),
                  onError,
                })
              }}
            >
              <Trash2 aria-hidden="true" />
              {t.actions.delete}
            </Button>
          </>
        )}
      </div>

      {showForm && (
        <DoseForm
          med={med}
          petId={petId}
          tz={tz}
          userId={userId}
          lastGivenAt={lastGiven?.given_at ?? null}
          onDone={() => setShowForm(false)}
        />
      )}

      {showHistory && (
        <ul className="divide-y rounded-2xl neu-inset" aria-label={t.dose.history}>
          {logs.map((l) => (
            <li key={l.id} className="flex items-center justify-between gap-2 px-3 py-2">
              <div className="min-w-0 text-sm">
                <p>
                  {t.dose.historyLine(
                    l.status === 'given' ? t.dose.given : t.dose.skipped,
                    formatDateTime(l.given_at, tz),
                    who(l),
                  )}
                </p>
                {l.notes && <p className="text-muted-foreground">{l.notes}</p>}
              </div>
              {userId && l.given_by === userId && (
                <Button
                  variant="ghost"
                  className="text-destructive"
                  disabled={deleteLog.isPending}
                  onClick={() => {
                    if (!window.confirm(t.dose.deleteConfirm)) return
                    deleteLog.mutate(l.id, {
                      onSuccess: () => toast.success(t.dose.deleted),
                      onError,
                    })
                  }}
                >
                  {t.dose.delete}
                </Button>
              )}
            </li>
          ))}
        </ul>
      )}
    </li>
  )
}

function DoseForm({
  med,
  petId,
  tz,
  userId,
  lastGivenAt,
  onDone,
}: {
  med: Medication
  petId: string
  tz: string
  userId: string | undefined
  lastGivenAt: string | null
  onDone: () => void
}) {
  const create = useCreateLog(petId)
  const [status, setStatus] = useState<MedLogStatus>('given')
  const [givenAt, setGivenAt] = useState(() => toInputValue(new Date().toISOString(), tz))
  const [notes, setNotes] = useState('')
  const [error, setError] = useState<string>()
  const id = `dose-${med.id}`

  function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!givenAt) return setError(t.dose.givenAtRequired)
    if (!userId) return setError(t.errors.generic)
    const iso = fromInputValue(givenAt, tz)
    if (
      status === 'given' &&
      needsDoseConfirmation({
        scheduleType: med.schedule_type,
        intervalHours: med.interval_hours,
        lastGivenAt,
        now: new Date(iso),
      }) &&
      !window.confirm(t.dose.tooSoon(med.interval_hours!))
    )
      return
    setError(undefined)
    create.mutate(
      {
        medication_id: med.id,
        status,
        given_at: iso,
        given_by: userId,
        notes: notes.trim() || null,
      },
      {
        onSuccess: () => {
          toast.success(t.dose.saved)
          onDone()
        },
        onError: (err) => setError(err.message),
      },
    )
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-3 rounded-2xl neu-inset p-3">
      <div className="space-y-2">
        <Label htmlFor={`${id}-status`}>{t.dose.status}</Label>
        <NativeSelect
          id={`${id}-status`}
          value={status}
          onChange={(e) => setStatus(e.target.value as MedLogStatus)}
        >
          <option value="given">{t.dose.given}</option>
          <option value="skipped">{t.dose.skipped}</option>
        </NativeSelect>
      </div>
      <FormField
        id={`${id}-at`}
        label={t.dose.givenAt}
        type="datetime-local"
        value={givenAt}
        onChange={(e) => setGivenAt(e.target.value)}
      />
      <FormField
        id={`${id}-notes`}
        label={t.dose.notes}
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
      />
      <FormError message={error} />
      <Button type="submit" disabled={create.isPending}>
        <Save aria-hidden="true" />
        {t.dose.save}
      </Button>
    </form>
  )
}
