import { Save } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { FormError } from '@/features/auth/components/AuthCard'
import { FormField } from '@/features/auth/components/FormField'
import { NativeSelect } from '@/features/households/components/NativeSelect'
import { fileErrors } from '@/lib/image-compression'
import { uploadPetFile } from '@/lib/storage'
import { useCreatePet, useUpdatePet, type Pet } from '../api'
import { emptyPet, petSchema, type PetValues } from '../schemas'
import { SPECIES } from '../species'
import { petStrings as t } from '../strings'

const textareaClass =
  'min-h-24 w-full rounded-md border border-input bg-background px-3 py-2 text-base shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 md:text-sm'

function toFormValues(p: Pet): PetValues {
  return {
    name: p.name,
    species: p.species,
    species_other: p.species_other ?? '',
    breed: p.breed ?? '',
    sex: p.sex,
    birth_date: p.birth_date ?? '',
    birth_date_is_estimated: p.birth_date_is_estimated ?? false,
    color: p.color ?? '',
    microchip: p.microchip ?? '',
    sterilized: p.sterilized === null ? 'unknown' : p.sterilized ? 'yes' : 'no',
    notes: p.notes ?? '',
  }
}

/** Create (no `pet`) or edit. Saves the pet first, then uploads the optional photo. */
export function PetForm({
  householdId,
  pet,
  onDone,
}: {
  householdId: string
  pet?: Pet
  onDone: (petId: string) => void
}) {
  const qc = useQueryClient()
  const create = useCreatePet(householdId)
  const update = useUpdatePet()
  const [photo, setPhoto] = useState<File | null>(null)
  const [photoError, setPhotoError] = useState<string>()
  const [error, setError] = useState<string>()
  const [uploading, setUploading] = useState(false)
  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<PetValues>({
    resolver: zodResolver(petSchema),
    defaultValues: pet ? toFormValues(pet) : emptyPet,
  })
  const species = useWatch({ control, name: 'species' })
  const hasBirthDate = !!useWatch({ control, name: 'birth_date' })

  const preview = useMemo(() => (photo ? URL.createObjectURL(photo) : undefined), [photo])
  useEffect(() => () => (preview ? URL.revokeObjectURL(preview) : undefined), [preview])

  async function onSubmit(values: PetValues) {
    setError(undefined)
    try {
      let id = pet?.id
      if (id) await update.mutateAsync({ id, values })
      else id = (await create.mutateAsync(values)).id
      if (photo) {
        setUploading(true)
        try {
          const { path } = await uploadPetFile(id, photo, { avatar: true })
          await update.mutateAsync({ id, photo_path: path })
          // Same path on every upload: drop the cached signed URL so the new photo shows.
          qc.invalidateQueries({ queryKey: ['pet-file-url'] })
        } catch {
          toast.error(t.form.photoFailed)
        }
      }
      toast.success(pet ? t.form.saved : t.form.created)
      onDone(id)
    } catch (e) {
      setError(e instanceof Error ? e.message : t.errors.generic)
    } finally {
      setUploading(false)
    }
  }

  const busy = isSubmitting || uploading
  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="photo">{t.fields.photo}</Label>
        <div className="flex items-center gap-4">
          <div className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-full bg-muted text-3xl">
            {preview ? <img src={preview} alt="" className="size-full object-cover" /> : '🐾'}
          </div>
          {/* No `capture`: it would force the camera and hide the gallery on mobile. */}
          <input
            id="photo"
            type="file"
            accept="image/*"
            aria-describedby={photoError ? 'photo-error' : undefined}
            className="min-h-11 w-full min-w-0 text-sm file:mr-3 file:min-h-11 file:rounded-md file:border file:bg-background file:px-3 file:text-sm"
            onChange={(e) => {
              const file = e.target.files?.[0] ?? null
              if (file && !file.type.startsWith('image/')) {
                setPhoto(null)
                setPhotoError(fileErrors.type)
                return
              }
              setPhotoError(undefined)
              setPhoto(file)
            }}
          />
        </div>
        {photoError && (
          <p id="photo-error" role="alert" className="text-sm text-destructive">
            {photoError}
          </p>
        )}
      </div>

      <FormField id="name" label={t.fields.name} error={errors.name} {...register('name')} />

      <div className="space-y-2">
        <Label htmlFor="species">{t.fields.species}</Label>
        <NativeSelect id="species" {...register('species')}>
          {SPECIES.map((s) => (
            <option key={s} value={s}>
              {t.species[s]}
            </option>
          ))}
        </NativeSelect>
      </div>
      {species === 'other' && (
        <FormField
          id="species_other"
          label={t.fields.speciesOther}
          error={errors.species_other}
          {...register('species_other')}
        />
      )}

      <FormField id="breed" label={t.fields.breed} {...register('breed')} />

      <div className="space-y-2">
        <Label htmlFor="sex">{t.fields.sex}</Label>
        <NativeSelect id="sex" {...register('sex')}>
          {(['male', 'female', 'unknown'] as const).map((s) => (
            <option key={s} value={s}>
              {t.sex[s]}
            </option>
          ))}
        </NativeSelect>
      </div>

      <FormField
        id="birth_date"
        label={t.fields.birthDate}
        type="date"
        error={errors.birth_date}
        {...register('birth_date')}
      />
      {hasBirthDate && (
        <label className="flex min-h-11 items-center gap-3">
          <input type="checkbox" className="size-5" {...register('birth_date_is_estimated')} />
          <span className="text-sm">{t.fields.birthDateIsEstimated}</span>
        </label>
      )}

      <FormField id="color" label={t.fields.color} {...register('color')} />
      <FormField id="microchip" label={t.fields.microchip} {...register('microchip')} />

      <div className="space-y-2">
        <Label htmlFor="sterilized">{t.fields.sterilized}</Label>
        <NativeSelect id="sterilized" {...register('sterilized')}>
          {(['unknown', 'yes', 'no'] as const).map((s) => (
            <option key={s} value={s}>
              {t.sterilized[s]}
            </option>
          ))}
        </NativeSelect>
      </div>

      <div className="space-y-2">
        <Label htmlFor="notes">{t.fields.notes}</Label>
        <textarea id="notes" className={textareaClass} {...register('notes')} />
      </div>

      <FormError message={error} />
      <Button type="submit" className="w-full" disabled={busy}>
        <Save className="size-4" aria-hidden="true" />
        {uploading ? t.form.uploading : pet ? t.form.save : t.form.create}
      </Button>
    </form>
  )
}
