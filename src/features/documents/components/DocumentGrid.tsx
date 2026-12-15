import { FileText, Pencil } from 'lucide-react'
import { useState } from 'react'
import { format, parseISO } from 'date-fns'
import { es } from 'date-fns/locale'
import { Button } from '@/components/ui/button'
import { usePetFileUrl } from '@/lib/storage'
import type { PetDocument } from '../api'
import { docStrings as t } from '../strings'
import { DocumentViewer } from './DocumentViewer'

const isPdf = (d: PetDocument) => d.mime_type === 'application/pdf'
const nameOf = (d: PetDocument) => d.title ?? t.kind[d.kind]

function Tile({
  doc,
  onOpen,
  onEdit,
}: {
  doc: PetDocument
  onOpen: () => void
  onEdit?: () => void
}) {
  const url = usePetFileUrl(doc.storage_path)
  const name = nameOf(doc)
  const media = isPdf(doc) ? (
    <span className="flex size-full flex-col items-center justify-center gap-1 text-muted-foreground">
      <FileText className="size-10" aria-hidden="true" />
      <span className="text-xs font-medium">{t.viewer.pdf}</span>
    </span>
  ) : url.data ? (
    <img src={url.data} alt="" loading="lazy" className="size-full object-cover" />
  ) : null
  const frame =
    'block aspect-square w-full overflow-hidden rounded-md border bg-muted outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50'
  return (
    <li className="space-y-1">
      {isPdf(doc) ? (
        <a
          href={url.data}
          target="_blank"
          rel="noopener"
          aria-label={t.viewer.openPdf(name)}
          aria-disabled={!url.data}
          className={frame}
        >
          {media}
        </a>
      ) : (
        <button type="button" aria-label={t.viewer.open(name)} onClick={onOpen} className={frame}>
          {media}
        </button>
      )}
      <p className="truncate text-sm font-medium">{name}</p>
      <p className="truncate text-xs text-muted-foreground">
        {t.kind[doc.kind]}
        {doc.taken_on && ` · ${format(parseISO(doc.taken_on), 'd MMM yyyy', { locale: es })}`}
      </p>
      {onEdit && (
        <Button variant="outline" size="sm" className="w-full" onClick={onEdit}>
          <Pencil aria-hidden="true" />
          {t.detail.edit}
        </Button>
      )}
    </li>
  )
}

/** Thumbnail grid + fullscreen viewer. `onEdit` shows an edit button per tile. */
export function DocumentGrid({
  docs,
  onEdit,
}: {
  docs: PetDocument[]
  onEdit?: (doc: PetDocument) => void
}) {
  const [viewing, setViewing] = useState<PetDocument | null>(null)
  return (
    <>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {docs.map((d) => (
          <Tile
            key={d.id}
            doc={d}
            onOpen={() => setViewing(d)}
            onEdit={onEdit && (() => onEdit(d))}
          />
        ))}
      </ul>
      {viewing && (
        <DocumentViewer
          path={viewing.storage_path}
          title={nameOf(viewing)}
          onClose={() => setViewing(null)}
        />
      )}
    </>
  )
}
