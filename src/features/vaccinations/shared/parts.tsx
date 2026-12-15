import {
  AlertTriangle,
  CalendarClock,
  Pencil,
  Plus,
  Save,
  Trash2,
  X,
  type LucideIcon,
} from 'lucide-react'
import { useState, type ComponentProps, type FormEvent, type ReactNode } from 'react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { FormError } from '@/features/auth/components/AuthCard'
import { dueState, formatDateOnly, recordStrings as t } from './records'

const textareaClass =
  'min-h-24 w-full rounded-md border border-input bg-background px-3 py-2 text-base shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 md:text-sm'

export function NotesField({
  label = t.notes,
  ...props
}: ComponentProps<'textarea'> & { label?: string }) {
  return (
    <div className="space-y-2">
      <Label htmlFor={props.id}>{label}</Label>
      <textarea className={textareaClass} {...props} />
    </div>
  )
}

/** "Próxima: fecha"; gets a "Vencida" badge once the date has passed. */
export function DueLabel({ date, label = t.dueNext }: { date: string | null; label?: string }) {
  const state = dueState(date)
  if (state === 'none') return null
  return (
    <p
      className={
        state === 'overdue'
          ? 'text-sm font-medium text-destructive'
          : 'text-sm text-muted-foreground'
      }
    >
      {state === 'overdue' && (
        <span className="mr-1 rounded bg-destructive px-1.5 py-0.5 text-xs text-white">
          <AlertTriangle className="mr-1 inline size-3.5 align-text-bottom" aria-hidden="true" />
          {t.overdue}
        </span>
      )}
      {state !== 'overdue' && (
        <CalendarClock className="mr-1 inline size-4 align-text-bottom" aria-hidden="true" />
      )}
      {label}: {formatDateOnly(date!)}
    </p>
  )
}

export function RecordForm({
  onSubmit,
  error,
  busy,
  onCancel,
  title,
  children,
}: {
  onSubmit: (e: FormEvent<HTMLFormElement>) => void
  error?: string
  busy: boolean
  onCancel: () => void
  title: string
  children: ReactNode
}) {
  return (
    <form
      onSubmit={onSubmit}
      noValidate
      aria-label={title}
      className="space-y-4 rounded-lg border p-4"
    >
      <h2 className="text-lg font-semibold">{title}</h2>
      {children}
      <FormError message={error} />
      <div className="flex gap-2">
        <Button type="submit" className="flex-1" disabled={busy}>
          <Save aria-hidden="true" />
          {t.save}
        </Button>
        <Button type="button" variant="outline" onClick={onCancel} disabled={busy}>
          <X aria-hidden="true" />
          {t.cancel}
        </Button>
      </div>
    </form>
  )
}

type Query<T> = {
  isPending: boolean
  isError: boolean
  data: T[] | undefined
  refetch: () => unknown
}

/**
 * Shared tab shell: add button, loading/error/empty states, list with edit/delete
 * (hidden when !canEdit) and an inline form. Delete asks window.confirm.
 */
export function RecordTab<T extends { id: string }>({
  query,
  canEdit,
  addLabel,
  Icon,
  emptyTitle,
  emptyBody,
  deleteConfirm,
  onDelete,
  renderItem,
  renderForm,
  before,
}: {
  query: Query<T>
  canEdit: boolean
  addLabel: string
  Icon: LucideIcon
  emptyTitle: string
  emptyBody: string
  deleteConfirm: (item: T) => string
  onDelete: (item: T) => Promise<unknown>
  renderItem: (item: T, controls: ReactNode) => ReactNode
  renderForm: (editing: T | undefined, close: () => void) => ReactNode
  before?: ReactNode
}) {
  // undefined = closed, null = creating, T = editing
  const [editing, setEditing] = useState<T | null | undefined>(undefined)
  const close = () => setEditing(undefined)

  async function remove(item: T) {
    if (!window.confirm(deleteConfirm(item))) return
    try {
      await onDelete(item)
      toast.success(t.deleted)
    } catch (e) {
      toast.error(e instanceof Error ? e.message : t.errors.generic)
    }
  }

  if (query.isPending)
    return (
      <p role="status" className="py-8 text-center text-muted-foreground">
        {t.loading}
      </p>
    )
  if (query.isError)
    return (
      <div role="alert" className="space-y-3 py-8 text-center">
        <p className="text-destructive">{t.loadError}</p>
        <Button variant="outline" onClick={() => query.refetch()}>
          {t.retry}
        </Button>
      </div>
    )

  const items = query.data ?? []
  return (
    <div className="space-y-4">
      {canEdit && editing === undefined && (
        <Button className="w-full sm:w-auto" onClick={() => setEditing(null)}>
          <Plus aria-hidden="true" />
          {addLabel}
        </Button>
      )}
      {editing !== undefined && renderForm(editing ?? undefined, close)}
      {before}
      {items.length === 0 ? (
        <div className="rounded-lg border border-dashed p-8 text-center">
          <Icon className="mx-auto mb-2 size-10 text-muted-foreground" aria-hidden="true" />
          <p className="font-medium">{emptyTitle}</p>
          <p className="mt-1 text-sm text-muted-foreground">{emptyBody}</p>
        </div>
      ) : (
        <ul className="space-y-3">
          {items.map((item) => (
            <li key={item.id} className="rounded-lg border p-4">
              {renderItem(
                item,
                canEdit && (
                  <div className="mt-3 flex gap-2">
                    <Button size="sm" variant="outline" onClick={() => setEditing(item)}>
                      <Pencil aria-hidden="true" />
                      {t.edit}
                    </Button>
                    <Button size="sm" variant="outline" onClick={() => remove(item)}>
                      <Trash2 aria-hidden="true" />
                      {t.delete}
                    </Button>
                  </div>
                ),
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
