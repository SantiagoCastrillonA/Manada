import { useEffect, useRef, type KeyboardEvent } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { QueryError } from '@/components/query-error'
import { SkeletonList } from '@/components/ui/skeleton'
import { usePet } from '../api'
import { BackLink } from '../components/BackLink'
import { PetAvatar } from '../components/PetAvatar'
import { PetHero, PetSummary } from '../components/PetSummary'
import { speciesLabel } from '../species'
import { petStrings as t } from '../strings'
import { SUMMARY_ICON, SUMMARY_LABEL, TABS } from '../tabs'
import { useCanEdit } from '../use-can-edit'
import { PetNotFound } from './PetNotFound'

export function PetDetailPage() {
  const { petId, tab } = useParams()
  const pet = usePet(petId)
  const canEdit = useCanEdit()

  if (pet.isPending) return <SkeletonList label={t.loading} rows={3} className="h-32" />
  if (pet.isError) return <QueryError message={t.sheet.loadError} onRetry={pet.refetch} />
  if (!pet.data) return <PetNotFound />
  if (tab && !TABS.some((x) => x.slug === tab))
    return <Navigate to={`/mascotas/${pet.data.id}`} replace />

  const current = TABS.find((x) => x.slug === tab)
  return (
    <div className="space-y-4">
      <BackLink />
      {current ? (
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
      ) : (
        <PetHero pet={pet.data} />
      )}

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
          <PetSummary pet={pet.data} canEdit={canEdit} />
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
      className="-mx-4 flex gap-2 overflow-x-auto px-4 py-3"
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
            className={`inline-flex min-h-11 shrink-0 items-center gap-2 rounded-2xl border border-[var(--neu-edge)] px-4 text-sm whitespace-nowrap transition-shadow duration-200 ${isActive ? 'neu-pressed font-bold text-ring' : 'neu-raised-sm font-medium text-muted-foreground'}`}
          >
            <Icon className="size-5 shrink-0" aria-hidden="true" />
            {label}
          </Link>
        )
      })}
    </div>
  )
}
