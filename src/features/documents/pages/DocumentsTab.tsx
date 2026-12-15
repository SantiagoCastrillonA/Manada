import { FileText, Upload } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import type { TabProps } from '@/features/pets/types'
import { useDocuments, type PetDocument } from '../api'
import { DocumentEditForm } from '../components/DocumentEditForm'
import { DocumentGrid } from '../components/DocumentGrid'
import { DocumentUploadForm } from '../components/DocumentUploadForm'
import { DOC_KINDS } from '../schemas'
import { docStrings as t } from '../strings'

type Kind = (typeof DOC_KINDS)[number]

export function DocumentsTab({ petId, canEdit }: TabProps) {
  const docs = useDocuments(petId)
  const [adding, setAdding] = useState(false)
  const [editing, setEditing] = useState<PetDocument | null>(null)
  const [filter, setFilter] = useState<Kind | null>(null)

  if (docs.isPending)
    return (
      <p role="status" className="py-8 text-center text-muted-foreground">
        {t.loading}
      </p>
    )
  if (docs.isError)
    return (
      <p role="alert" className="py-8 text-center text-destructive">
        {t.loadError}
      </p>
    )

  const shown = filter ? docs.data.filter((d) => d.kind === filter) : docs.data
  const chip = (label: string, value: Kind | null) => (
    <Button
      key={label}
      variant={filter === value ? 'default' : 'outline'}
      aria-pressed={filter === value}
      className="rounded-full"
      onClick={() => setFilter(value)}
    >
      {label}
    </Button>
  )

  return (
    <div className="space-y-4">
      {adding ? (
        <DocumentUploadForm
          petId={petId}
          onDone={() => setAdding(false)}
          onCancel={() => setAdding(false)}
        />
      ) : editing ? (
        <DocumentEditForm key={editing.id} doc={editing} onDone={() => setEditing(null)} />
      ) : (
        canEdit && (
          <Button className="w-full" onClick={() => setAdding(true)}>
            <Upload aria-hidden="true" />
            {t.add}
          </Button>
        )
      )}
      {docs.data.length > 0 && (
        <div role="group" aria-label={t.filter.label} className="flex flex-wrap gap-2">
          {chip(t.filter.all, null)}
          {DOC_KINDS.map((k) => chip(t.kind[k], k))}
        </div>
      )}
      {shown.length === 0 ? (
        <div className="py-8 text-center text-muted-foreground">
          <FileText className="mx-auto mb-2 size-10" aria-hidden="true" />
          <p>{docs.data.length === 0 ? t.empty : t.emptyFiltered}</p>
        </div>
      ) : (
        <DocumentGrid
          docs={shown}
          onEdit={
            canEdit
              ? (d) => {
                  setAdding(false)
                  setEditing(d)
                }
              : undefined
          }
        />
      )}
    </div>
  )
}
