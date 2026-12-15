import { Link } from 'react-router-dom'
import type { Pet } from '../api'
import { petAge } from '../age'
import { speciesLabel } from '../species'
import { petStrings as t } from '../strings'
import { PetAvatar } from './PetAvatar'

export function PetCard({ pet }: { pet: Pet }) {
  const detail = [speciesLabel(pet.species, pet.species_other), pet.breed]
    .filter(Boolean)
    .join(' · ')
  return (
    <Link
      to={`/mascotas/${pet.id}`}
      className="flex min-h-11 items-center gap-4 rounded-3xl neu-raised-sm p-4 text-card-foreground outline-none hover:-translate-y-0.5 hover:shadow-[var(--shadow-raised)] active:translate-y-0 active:shadow-[var(--shadow-pressed)]"
    >
      <PetAvatar pet={pet} />
      <div className="min-w-0 flex-1">
        <p className="truncate text-lg font-bold">{pet.name}</p>
        <p className="truncate text-sm text-muted-foreground">{detail}</p>
        {pet.birth_date && (
          <p className="text-sm text-muted-foreground">
            {petAge(pet.birth_date)}
            {pet.birth_date_is_estimated && ` (${t.detail.approx})`}
          </p>
        )}
        {pet.archived_at && (
          <p className="text-sm font-medium text-muted-foreground">{t.archivedBadge}</p>
        )}
      </div>
    </Link>
  )
}
