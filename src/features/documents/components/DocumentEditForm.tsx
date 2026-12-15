import { Save, Trash2, X } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { FormError } from '@/features/auth/components/AuthCard'
import { FormField } from '@/features/auth/components/FormField'
import { NativeSelect } from '@/features/households/components/NativeSelect'
import { useDeleteDocument, useUpdateDocument, type PetDocument } from '../api'
import { DOC_KINDS, docSchema, type DocValues } from '../schemas'
import { docStrings as t } from '../strings'

/** Edits title, type and date; deletes the row and its file. Link fields are kept as they are. */
export function DocumentEditForm({ doc, onDone }: { doc: PetDocument; onDone: () => void }) {
  const update = useUpdateDocument(doc.pet_id)
  const remove = useDeleteDocument(doc.pet_id)
  const [error, setError] = useState<string>()
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<DocValues>({
    resolver: zodResolver(docSchema),
    defaultValues: {
      kind: doc.kind,
      title: doc.title ?? '',
      taken_on: doc.taken_on ?? '',
      vaccination_id: doc.vaccination_id ?? '',
      vet_visit_id: doc.vet_visit_id ?? '',
    },
  })

  return (
    <form
      onSubmit={handleSubmit((values) => {
        setError(undefined)
        update.mutate(
          { id: doc.id, values },
          {
            onSuccess: () => {
              toast.success(t.detail.saved)
              onDone()
            },
            onError: (e) => setError(e.message),
          },
        )
      })}
      noValidate
      aria-label={t.detail.title}
      className="space-y-4 rounded-3xl neu-raised p-5"
    >
      <h2 className="text-lg font-semibold">{t.detail.title}</h2>
      <div className="space-y-2">
        <Label htmlFor="edit-doc-kind">{t.fields.kind}</Label>
        <NativeSelect id="edit-doc-kind" {...register('kind')}>
          {DOC_KINDS.map((k) => (
            <option key={k} value={k}>
              {t.kind[k]}
            </option>
          ))}
        </NativeSelect>
      </div>
      <FormField
        id="edit-doc-title"
        label={t.fields.title}
        error={errors.title}
        {...register('title')}
      />
      <FormField
        id="edit-doc-date"
        label={t.fields.taken_on}
        type="date"
        error={errors.taken_on}
        {...register('taken_on')}
      />
      <FormError message={error} />
      <div className="flex flex-wrap gap-3">
        <Button type="button" variant="outline" onClick={onDone}>
          <X aria-hidden="true" />
          {t.detail.cancel}
        </Button>
        <Button
          type="button"
          variant="outline"
          className="text-destructive"
          disabled={remove.isPending}
          onClick={() => {
            if (!window.confirm(t.detail.deleteConfirm(doc.title ?? t.kind[doc.kind]))) return
            remove.mutate(doc, {
              onSuccess: () => {
                toast.success(t.detail.deleted)
                onDone()
              },
              onError: (e) => setError(e.message),
            })
          }}
        >
          <Trash2 aria-hidden="true" />
          {t.detail.delete}
        </Button>
        <Button type="submit" className="flex-1" disabled={update.isPending}>
          <Save aria-hidden="true" />
          {t.detail.save}
        </Button>
      </div>
    </form>
  )
}
