import { Archive, ArchiveRestore, Pencil } from 'lucide-react'
import { useEffect, useRef, type KeyboardEvent } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { useArchivePet, usePet, useUnarchivePet, type Pet } from '../api'
import { petAge } from '../age'
import { PetAvatar } from '../components/PetAvatar'
import { speciesLabel } from '../species'
import { petStrings as t } from '../strings'
import { SUMMARY_ICON, SUMMARY_LABEL, TABS } from '../tabs'
import { useCanEdit } from '../use-can-edit'
import { PetNotFound } from './PetNotFound'

export function PetDetailPage() {
  const { petId, tab } = useParams()
  const pet = usePet(petId)
  const canEdit = useCanEdit()

  if (pet.isPending)
    return (
      <p role="status" className="m-auto text-muted-foreground">
        {t.loading}
      </p>
    )
  if (!pet.data) return <PetNotFound />
  if (tab && !TABS.some((x) => x.slug === tab))
    return <Navigate to={`/mascotas/${pet.data.id}`} replace />

  const current = TABS.find((x) => x.slug === tab)
  return (
    <div className="space-y-4">
      <Link to="/" className="inline-flex min-h-11 items-center text-sm text-primary underline">
        {t.backToList}
      </Link>
      <header className="flex items-center gap-4">
        <PetAvatar pet={pet.data} className="size-20 text-4xl" />
        <div className="min-w-0">
          <h1 className="truncate text-2xl font-semibold">{pet.data.name}</h1>
          <p className="truncate text-sm text-muted-foreground">
            {speciesLabel(pet.data.species, pet.data.species_other)}
            {pet.data.breed && ` · ${pet.data.breed}`}
          </p>
          {pet.data.archived_at && (
            <p className="text-sm font-medium text-muted-foreground">{t.archivedBadge}</p>
          )}
        </div>
      </header>

      <PetTabs petId={pet.data.id} active={tab} />
      <div
        role="tabpanel"
        id="pet-tabpanel"
        aria-labelledby={`pet-tab-${current?.slug ?? 'resumen'}`}
        tabIndex={0}
        className="outline-none"
      >
        {current ? (
          <current.Component petId={pet.data.id} canEdit={canEdit} />
        ) : (
          <Summary pet={pet.data} canEdit={canEdit} />
        )}
      </div>
    </div>
  )
}

function PetTabs({ petId, active }: { petId: string; active?: string }) {
  const list = useRef<HTMLDivElement>(null)
  const items = [{ slug: 'resumen', label: SUMMARY_LABEL, Icon: SUMMARY_ICON }, ...TABS]
  const selected = active ?? 'resumen'

  useEffect(() => {
    list.current
      ?.querySelector('[aria-selected="true"]')
      ?.scrollIntoView?.({ inline: 'center', block: 'nearest' })
  }, [selected])

  // Arrow keys move focus between tabs; Enter follows the link (manual activation).
  function onKeyDown(e: KeyboardEvent) {
    const tabs = [...(list.current?.querySelectorAll<HTMLElement>('[role="tab"]') ?? [])]
    const i = tabs.indexOf(document.activeElement as HTMLElement)
    if (i < 0) return
    const next = {
      ArrowRight: (i + 1) % tabs.length,
      ArrowLeft: (i - 1 + tabs.length) % tabs.length,
      Home: 0,
      End: tabs.length - 1,
    }[e.key]
    if (next === undefined) return
    e.preventDefault()
    tabs[next].focus()
  }

  return (
    <div
      ref={list}
      role="tablist"
      aria-label={t.tabs.label}
      onKeyDown={onKeyDown}
      className="-mx-4 flex gap-1 overflow-x-auto border-b px-4"
    >
      {items.map(({ slug, label, Icon }) => {
        const isActive = slug === selected
        return (
          <Link
            key={slug}
            id={`pet-tab-${slug}`}
            role="tab"
            aria-selected={isActive}
            aria-controls="pet-tabpanel"
            tabIndex={isActive ? 0 : -1}
            to={slug === 'resumen' ? `/mascotas/${petId}` : `/mascotas/${petId}/${slug}`}
            className={`inline-flex min-h-11 shrink-0 items-center gap-2 border-b-2 px-3 text-sm whitespace-nowrap outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 ${isActive ? 'border-primary font-semibold text-foreground' : 'border-transparent text-muted-foreground'}`}
          >
            <Icon className="size-5 shrink-0" aria-hidden="true" />
            {label}
          </Link>
        )
      })}
    </div>
  )
}

function Summary({ pet, canEdit }: { pet: Pet; canEdit: boolean }) {
  const archive = useArchivePet(pet.id)
  const unarchive = useUnarchivePet(pet.id)
  const sterilized =
    pet.sterilized === null
      ? t.sterilized.unknown
      : pet.sterilized
        ? t.sterilized.yes
        : t.sterilized.no
  const rows: [string, string | null][] = [
    [t.fields.sex, t.sex[pet.sex]],
    [
      t.detail.age,
      pet.birth_date
        ? `${petAge(pet.birth_date)}${pet.birth_date_is_estimated ? ` (${t.detail.approx})` : ''}`
        : null,
    ],
    [t.fields.color, pet.color],
    [t.fields.microchip, pet.microchip],
    [t.fields.sterilized, sterilized],
    [t.fields.notes, pet.notes],
  ]

  return (
    <div className="space-y-4">
      <dl className="space-y-3">
        {rows.map(([label, value]) => (
          <div key={label}>
            <dt className="text-sm text-muted-foreground">{label}</dt>
            <dd className="whitespace-pre-wrap">{value ?? t.detail.noData}</dd>
          </div>
        ))}
      </dl>
      {canEdit && (
        <div className="flex gap-3">
          <Button asChild variant="outline" className="flex-1">
            <Link to={`/mascotas/${pet.id}/editar`}>
              <Pencil aria-hidden="true" />
              {t.detail.edit}
            </Link>
          </Button>
          {pet.archived_at ? (
            <Button
              variant="outline"
              className="flex-1"
              disabled={unarchive.isPending}
              onClick={() =>
                unarchive.mutate(undefined, {
                  onSuccess: () => toast.success(t.detail.restored),
                  onError: (e) => toast.error(e.message),
                })
              }
            >
              <ArchiveRestore aria-hidden="true" />
              {t.detail.restore}
            </Button>
          ) : (
            <Button
              variant="outline"
              className="flex-1"
              disabled={archive.isPending}
              onClick={() => {
                if (!window.confirm(t.detail.archiveConfirm(pet.name))) return
                archive.mutate(undefined, {
                  onSuccess: () => toast.success(t.detail.archived),
                  onError: (e) => toast.error(e.message),
                })
              }}
            >
              <Archive aria-hidden="true" />
              {t.detail.archive}
            </Button>
          )}
        </div>
      )}
    </div>
  )
}
