import { z } from 'zod'
import {
  optionalDate,
  orNull,
  requiredDate,
  todayDateOnly,
} from '@/features/vaccinations/shared/records'
import { vetVisitStrings as t } from './strings'

export const vetVisitSchema = z
  .object({
    visited_on: requiredDate,
    reason: z.string().trim().min(1, t.validation.reasonRequired).max(200, t.validation.reasonMax),
    clinic: z.string().trim(),
    vet_name: z.string().trim(),
    diagnosis: z.string().trim(),
    treatment: z.string().trim(),
    next_visit_on: optionalDate,
    notes: z.string().trim(),
  })
  .refine((v) => v.next_visit_on === '' || v.next_visit_on >= v.visited_on, {
    path: ['next_visit_on'],
    message: t.validation.nextBeforeVisit,
  })

export type VetVisitValues = z.infer<typeof vetVisitSchema>

export const emptyVetVisit = (): VetVisitValues => ({
  visited_on: todayDateOnly(),
  reason: '',
  clinic: '',
  vet_name: '',
  diagnosis: '',
  treatment: '',
  next_visit_on: '',
  notes: '',
})

export const toVetVisitRow = (v: VetVisitValues) => ({
  visited_on: v.visited_on,
  reason: v.reason,
  clinic: orNull(v.clinic),
  vet_name: orNull(v.vet_name),
  diagnosis: orNull(v.diagnosis),
  treatment: orNull(v.treatment),
  next_visit_on: orNull(v.next_visit_on),
  notes: orNull(v.notes),
})
