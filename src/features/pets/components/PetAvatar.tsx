import { usePetFileUrl } from '@/lib/storage'
import { cn } from '@/lib/utils'
import type { Pet } from '../api'
import { speciesIcons } from '../species'
import { petStrings as t } from '../strings'

export function PetAvatar({ pet, className }: { pet: Pet; className?: string }) {
  const url = usePetFileUrl(pet.photo_path)
  const Icon = speciesIcons[pet.species]
  return (
    <div
      className={cn(
        'flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-full neu-raised-sm p-1',
        className,
      )}
    >
      {url.data ? (
        <img
          src={url.data}
          alt={t.photo.alt(pet.name)}
          className="size-full rounded-full object-cover"
        />
      ) : (
        <span className="neu-inset flex size-full items-center justify-center rounded-full">
          <Icon className="size-1/2 text-ring" aria-hidden="true" />
        </span>
      )}
    </div>
  )
}
