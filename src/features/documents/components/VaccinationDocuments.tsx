import { Camera } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { useDocuments } from '../api'
import { docStrings as t } from '../strings'
import { DocumentGrid } from './DocumentGrid'
import { DocumentUploadForm } from './DocumentUploadForm'

/** Documents linked to one vaccination; with canEdit, attach a new one already linked. */
export function VaccinationDocuments({
  petId,
  vaccinationId,
  canEdit,
}: {
  petId: string
  vaccinationId: string
  canEdit: boolean
}) {
  const docs = useDocuments(petId)
  const [adding, setAdding] = useState(false)
  const linked = (docs.data ?? []).filter((d) => d.vaccination_id === vaccinationId)

  return (
    <section aria-label={t.vaccination.title} className="space-y-3">
      <h4 className="text-sm font-semibold">{t.vaccination.title}</h4>
      {docs.isPending && (
        <p role="status" className="text-sm text-muted-foreground">
          {t.loading}
        </p>
      )}
      {docs.isError && (
        <p role="alert" className="text-sm text-destructive">
          {t.loadError}
        </p>
      )}
      {docs.data &&
        (linked.length > 0 ? (
          <DocumentGrid docs={linked} />
        ) : (
          <p className="text-sm text-muted-foreground">{t.vaccination.empty}</p>
        ))}
      {canEdit &&
        (adding ? (
          <DocumentUploadForm
            petId={petId}
            vaccinationId={vaccinationId}
            onDone={() => setAdding(false)}
            onCancel={() => setAdding(false)}
          />
        ) : (
          <Button variant="outline" onClick={() => setAdding(true)}>
            <Camera aria-hidden="true" />
            {t.vaccination.attach}
          </Button>
        ))}
    </section>
  )
}
