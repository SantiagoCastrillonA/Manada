import { usePetFileUrl } from '@/lib/storage'
import { cn } from '@/lib/utils'
import type { Pet } from '../api'
import { speciesEmoji } from '../species'
import { petStrings as t } from '../strings'

export function PetAvatar({ pet, className }: { pet: Pet; className?: string }) {
  const url = usePetFileUrl(pet.photo_path)
  return (
    <div
      className={cn(
        'flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-full bg-muted text-3xl',
        className,
      )}
    >
      {url.data ? (
        <img src={url.data} alt={t.photo.alt(pet.name)} className="size-full object-cover" />
      ) : (
        <span aria-hidden>{speciesEmoji(pet.species)}</span>
      )}
    </div>
  )
}
