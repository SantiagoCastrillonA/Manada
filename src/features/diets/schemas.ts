import { z } from 'zod'
import { dietStrings as t } from './strings'

export const FOOD_TYPES = ['dry', 'wet', 'raw', 'homemade', 'seeds', 'live', 'other'] as const

const positive = (v: string) => v === '' || (Number.isFinite(Number(v)) && Number(v) > 0)

export const dietSchema = z
  .object({
    food_name: z.string().trim().min(1, t.validation.foodRequired).max(80, t.validation.foodMax),
    brand: z.string().trim(),
    food_type: z.enum(FOOD_TYPES),
    daily_amount: z.string().trim().refine(positive, t.validation.numberInvalid),
    amount_unit: z.string().trim(),
    meals_per_day: z
      .string()
      .trim()
      .refine(
        (v) => v === '' || (Number.isInteger(Number(v)) && Number(v) > 0),
        t.validation.mealsInvalid,
      ),
    started_on: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, t.validation.startRequired),
    ended_on: z.string(),
    package_size: z.string().trim().refine(positive, t.validation.numberInvalid),
    package_unit: z.string().trim(),
    notes: z.string().trim(),
  })
  .refine((v) => !v.ended_on || v.ended_on >= v.started_on, {
    path: ['ended_on'],
    message: t.validation.endAfterStart,
  })

export type DietValues = z.infer<typeof dietSchema>

const orNull = (v: string) => (v === '' ? null : v)
const numOrNull = (v: string) => (v === '' ? null : Number(v))

export function toDietRow(v: DietValues) {
  return {
    food_name: v.food_name,
    brand: orNull(v.brand),
    food_type: v.food_type,
    daily_amount: numOrNull(v.daily_amount),
    amount_unit: orNull(v.amount_unit),
    meals_per_day: numOrNull(v.meals_per_day),
    started_on: v.started_on,
    ended_on: orNull(v.ended_on),
    package_size: numOrNull(v.package_size),
    package_unit: orNull(v.package_unit),
    notes: orNull(v.notes),
  }
}
