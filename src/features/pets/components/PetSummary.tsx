import {
  Archive,
  ArchiveRestore,
  Cake,
  CalendarDays,
  CircleHelp,
  FileDown,
  Palette,
  Pencil,
  ScanLine,
  Scissors,
  StickyNote,
  Venus,
  Mars,
  type LucideIcon,
} from 'lucide-react'
import { format, parseISO } from 'date-fns'
import { es } from 'date-fns/locale'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { useArchivePet, useUnarchivePet, type Pet } from '../api'
import { petAge } from '../age'
import { speciesLabel } from '../species'
import { petStrings as t } from '../strings'
import { PetAvatar } from './PetAvatar'

const chip =
  'inline-flex min-h-8 items-center rounded-full neu-inset px-3 text-sm font-medium text-foreground'

function ageText(pet: Pet) {
  return pet.birth_date
    ? `${petAge(pet.birth_date)}${pet.birth_date_is_estimated ? ` (${t.detail.approx})` : ''}`
    : null
}

/** Big header card shown on the Summary tab. */
export function PetHero({ pet }: { pet: Pet }) {
  const age = ageText(pet)
  return (
    <header className="neu-raised flex flex-col items-center gap-3 rounded-3xl p-5 text-center">
      <PetAvatar
        pet={pet}
        className="size-28 text-4xl ring-2 ring-ring/40 ring-offset-2 ring-offset-background"
      />
      <div className="min-w-0 max-w-full">
        <h1 className="text-2xl font-bold break-words">{pet.name}</h1>
        <p className="text-sm text-muted-foreground">
          {speciesLabel(pet.species, pet.species_other)}
          {pet.breed && ` · ${pet.breed}`}
        </p>
      </div>
      <ul className="flex flex-wrap justify-center gap-2">
        <li className={chip}>{t.sex[pet.sex]}</li>
        {age && <li className={chip}>{age}</li>}
        {pet.sterilized && <li className={chip}>{t.fields.sterilized}</li>}
        {pet.archived_at && (
          <li className={`${chip} gap-1.5 font-bold`}>
            <Archive className="size-4" aria-hidden="true" />
            {t.archivedBadge}
          </li>
        )}
      </ul>
    </header>
  )
}

function Fact({ Icon, label, value }: { Icon: LucideIcon; label: string; value: string | null }) {
  return (
    <div className="neu-inset flex min-w-0 items-center gap-3 rounded-2xl p-3">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-ring">
        <Icon className="size-5" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <dt className="text-xs text-muted-foreground">{label}</dt>
        <dd
          className={`font-semibold break-words ${value ? '' : 'font-normal text-muted-foreground'}`}
        >
          {value ?? t.detail.noData}
        </dd>
      </div>
    </div>
  )
}

export function PetSummary({ pet, canEdit }: { pet: Pet; canEdit: boolean }) {
  const archive = useArchivePet(pet.id)
  const unarchive = useUnarchivePet(pet.id)
  const sterilized =
    pet.sterilized === null
      ? t.sterilized.unknown
      : pet.sterilized
        ? t.sterilized.yes
        : t.sterilized.no

  return (
    <div className="space-y-4">
      <dl className="grid grid-cols-1 gap-3 min-[400px]:grid-cols-2">
        <Fact
          Icon={pet.sex === 'male' ? Mars : pet.sex === 'female' ? Venus : CircleHelp}
          label={t.fields.sex}
          value={t.sex[pet.sex]}
        />
        <Fact Icon={Cake} label={t.detail.age} value={ageText(pet)} />
        <Fact
          Icon={CalendarDays}
          label={t.fields.birthDate}
          value={
            pet.birth_date
              ? format(parseISO(pet.birth_date), "d 'de' MMMM 'de' yyyy", { locale: es })
              : null
          }
        />
        <Fact Icon={Palette} label={t.fields.color} value={pet.color} />
        <Fact Icon={ScanLine} label={t.fields.microchip} value={pet.microchip} />
        <Fact Icon={Scissors} label={t.fields.sterilized} value={sterilized} />
      </dl>

      <section aria-labelledby="pet-notes" className="neu-inset rounded-2xl p-4">
        <h2 id="pet-notes" className="flex items-center gap-2 text-sm text-muted-foreground">
          <StickyNote className="size-5 text-ring" aria-hidden="true" />
          {t.fields.notes}
        </h2>
        <p className={`mt-2 whitespace-pre-line ${pet.notes ? '' : 'text-muted-foreground'}`}>
          {pet.notes || t.detail.noData}
        </p>
      </section>

      <Button asChild variant="outline" className="w-full">
        <Link to={`/mascotas/${pet.id}/ficha`}>
          <FileDown aria-hidden="true" />
          {t.sheet.open}
        </Link>
      </Button>

      {canEdit && (
        <div className="flex gap-3 pt-2">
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
              <ArchiveRestore className="text-amber-800" aria-hidden="true" />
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
              <Archive className="text-amber-800" aria-hidden="true" />
              {t.detail.archive}
            </Button>
          )}
        </div>
      )}
    </div>
  )
}
