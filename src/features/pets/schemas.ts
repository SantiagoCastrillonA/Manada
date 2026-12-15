import { z } from 'zod'
import { SPECIES } from './species'
import { petStrings as t } from './strings'

const today = () => new Date().toISOString().slice(0, 10)

export const petSchema = z
  .object({
    name: z.string().trim().min(1, t.validation.nameRequired).max(80, t.validation.nameMax),
    species: z.enum(SPECIES),
    species_other: z.string().trim(),
    breed: z.string().trim(),
    sex: z.enum(['male', 'female', 'unknown']),
    // '' = unknown date. Native date inputs emit yyyy-MM-dd.
    birth_date: z
      .string()
      .refine((v) => v === '' || /^\d{4}-\d{2}-\d{2}$/.test(v), t.validation.birthDateInvalid)
      .refine((v) => v <= today(), t.validation.birthDateFuture),
    birth_date_is_estimated: z.boolean(),
    color: z.string().trim(),
    microchip: z.string().trim(),
    sterilized: z.enum(['unknown', 'yes', 'no']),
    notes: z.string().trim(),
  })
  .refine((v) => v.species !== 'other' || v.species_other !== '', {
    path: ['species_other'],
    message: t.validation.speciesOtherRequired,
  })

export type PetValues = z.infer<typeof petSchema>

export const emptyPet: PetValues = {
  name: '',
  species: 'dog',
  species_other: '',
  breed: '',
  sex: 'unknown',
  birth_date: '',
  birth_date_is_estimated: false,
  color: '',
  microchip: '',
  sterilized: 'unknown',
  notes: '',
}

const orNull = (v: string) => (v === '' ? null : v)

/** Form values -> DB columns ('' -> null, tri-state -> boolean | null). */
export function toPetRow(v: PetValues) {
  return {
    name: v.name,
    species: v.species,
    species_other: v.species === 'other' ? orNull(v.species_other) : null,
    breed: orNull(v.breed),
    sex: v.sex,
    birth_date: orNull(v.birth_date),
    birth_date_is_estimated: v.birth_date ? v.birth_date_is_estimated : false,
    color: orNull(v.color),
    microchip: orNull(v.microchip),
    sterilized: v.sterilized === 'unknown' ? null : v.sterilized === 'yes',
    notes: orNull(v.notes),
  }
}
