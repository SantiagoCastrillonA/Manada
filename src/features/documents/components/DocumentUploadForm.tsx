import { Upload, X } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { FormError } from '@/features/auth/components/AuthCard'
import { FormField } from '@/features/auth/components/FormField'
import { NativeSelect } from '@/features/households/components/NativeSelect'
import { useUploadDocument, useVaccinationOptions, useVisitOptions } from '../api'
import { DOC_KINDS, docSchema, type DocValues } from '../schemas'
import { docStrings as t } from '../strings'

/** Upload form. With `vaccinationId` the document is pre-linked and the link selects are hidden. */
export function DocumentUploadForm({
  petId,
  vaccinationId,
  onDone,
  onCancel,
}: {
  petId: string
  vaccinationId?: string
  onDone: () => void
  onCancel: () => void
}) {
  const upload = useUploadDocument(petId)
  const vaccinations = useVaccinationOptions(petId, !vaccinationId)
  const visits = useVisitOptions(petId)
  const [file, setFile] = useState<File | null>(null)
  const [fileError, setFileError] = useState<string>()
  const [error, setError] = useState<string>()
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<DocValues>({
    resolver: zodResolver(docSchema),
    defaultValues: {
      kind: vaccinationId ? 'vaccine_card' : 'other',
      title: '',
      taken_on: '',
      vaccination_id: vaccinationId ?? '',
      vet_visit_id: '',
    },
  })

  function onSubmit(values: DocValues) {
    setError(undefined)
    if (!file) return setFileError(t.upload.fileRequired)
    upload.mutate(
      { file, values },
      {
        onSuccess: () => {
          toast.success(t.upload.done)
          onDone()
        },
        onError: (e) => setError(e.message),
      },
    )
  }

  const linkSelect = (
    id: string,
    label: string,
    field: 'vaccination_id' | 'vet_visit_id',
    options: { id: string; label: string }[] | undefined,
  ) =>
    options &&
    options.length > 0 && (
      <div className="space-y-2">
        <Label htmlFor={id}>{label}</Label>
        <NativeSelect id={id} {...register(field)}>
          <option value="">{t.fields.none}</option>
          {options.map((o) => (
            <option key={o.id} value={o.id}>
              {o.label}
            </option>
          ))}
        </NativeSelect>
      </div>
    )

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      aria-label={t.upload.title}
      className="space-y-4 rounded-lg border p-4"
    >
      <h2 className="text-lg font-semibold">{t.upload.title}</h2>
      <div className="space-y-2">
        <Label htmlFor="doc-file">{t.fields.file}</Label>
        {/* capture: on mobile opens camera or gallery depending on the browser. */}
        <input
          id="doc-file"
          type="file"
          accept="image/*,application/pdf"
          capture="environment"
          aria-invalid={fileError ? true : undefined}
          aria-describedby={fileError ? 'doc-file-error' : undefined}
          className="min-h-11 w-full min-w-0 text-sm file:mr-3 file:min-h-11 file:rounded-md file:border file:bg-background file:px-3 file:text-sm"
          onChange={(e) => {
            setFile(e.target.files?.[0] ?? null)
            setFileError(undefined)
          }}
        />
        {fileError && (
          <p id="doc-file-error" role="alert" className="text-sm text-destructive">
            {fileError}
          </p>
        )}
      </div>
      <div className="space-y-2">
        <Label htmlFor="doc-kind">{t.fields.kind}</Label>
        <NativeSelect id="doc-kind" {...register('kind')}>
          {DOC_KINDS.map((k) => (
            <option key={k} value={k}>
              {t.kind[k]}
            </option>
          ))}
        </NativeSelect>
      </div>
      <FormField
        id="doc-title"
        label={t.fields.title}
        error={errors.title}
        {...register('title')}
      />
      <FormField
        id="doc-date"
        label={t.fields.taken_on}
        type="date"
        error={errors.taken_on}
        {...register('taken_on')}
      />
      {!vaccinationId &&
        linkSelect('doc-vaccination', t.fields.vaccination, 'vaccination_id', vaccinations.data)}
      {!vaccinationId && linkSelect('doc-visit', t.fields.visit, 'vet_visit_id', visits.data)}
      <FormError message={error} />
      <div className="flex gap-3">
        <Button
          type="button"
          variant="outline"
          className="flex-1"
          onClick={onCancel}
          disabled={upload.isPending}
        >
          <X aria-hidden="true" />
          {t.upload.cancel}
        </Button>
        <Button type="submit" className="flex-1" disabled={upload.isPending}>
          <Upload aria-hidden="true" />
          {upload.isPending ? t.upload.uploading : t.upload.submit}
        </Button>
      </div>
      {upload.isPending && (
        <p role="status" className="text-sm text-muted-foreground">
          {t.upload.uploading}
        </p>
      )}
    </form>
  )
}
