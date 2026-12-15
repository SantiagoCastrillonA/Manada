import { z } from 'zod'
import {
  optionalDate,
  orNull,
  requiredDate,
  todayDateOnly,
} from '@/features/vaccinations/shared/records'
import { dewormingStrings as t } from './strings'

export const DEWORMING_KINDS = ['internal', 'external', 'both'] as const

export const dewormingSchema = z
  .object({
    kind: z.enum(DEWORMING_KINDS),
    product: z
      .string()
      .trim()
      .min(1, t.validation.productRequired)
      .max(120, t.validation.productMax),
    applied_on: requiredDate,
    next_due_on: optionalDate,
    notes: z.string().trim(),
  })
  .refine((v) => v.next_due_on === '' || v.next_due_on >= v.applied_on, {
    path: ['next_due_on'],
    message: t.validation.dueBeforeApplied,
  })

export type DewormingValues = z.infer<typeof dewormingSchema>

export const emptyDeworming = (): DewormingValues => ({
  kind: 'internal',
  product: '',
  applied_on: todayDateOnly(),
  next_due_on: '',
  notes: '',
})

export const toDewormingRow = (v: DewormingValues) => ({
  kind: v.kind,
  product: v.product,
  applied_on: v.applied_on,
  next_due_on: orNull(v.next_due_on),
  notes: orNull(v.notes),
})
