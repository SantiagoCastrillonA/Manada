import { z } from 'zod'
import { orNull, requiredDate, todayDateOnly } from '@/features/vaccinations/shared/records'
import { weightStrings as t } from './strings'

/** Accepts "4.25" or "4,25" (up to 3 decimals); numeric(6,3) caps it at 999.999. */
const parseKg = (v: string) => Number(v.replace(',', '.'))

export const weightSchema = z.object({
  weight_kg: z
    .string()
    .trim()
    .regex(/^\d{1,3}([.,]\d{1,3})?$/, t.validation.weightInvalid)
    .refine((v) => parseKg(v) > 0, t.validation.weightInvalid),
  measured_on: requiredDate,
  notes: z.string().trim(),
})

export type WeightValues = z.infer<typeof weightSchema>

export const emptyWeight = (): WeightValues => ({
  weight_kg: '',
  measured_on: todayDateOnly(),
  notes: '',
})

export const toWeightRow = (v: WeightValues) => ({
  weight_kg: parseKg(v.weight_kg),
  measured_on: v.measured_on,
  notes: orNull(v.notes),
})

/** Chart order: oldest first (does not mutate). */
export const sortWeightsAsc = <T extends { measured_on: string }>(logs: T[]) =>
  [...logs].sort((a, b) => a.measured_on.localeCompare(b.measured_on))
