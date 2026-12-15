import { z } from 'zod'
import { optionalDate, orNull, requiredDate, todayDateOnly } from './shared/records'
import { vaccinationStrings as t } from './strings'

export const vaccinationSchema = z
  .object({
    vaccine_name: z
      .string()
      .trim()
      .min(1, t.validation.nameRequired)
      .max(120, t.validation.nameMax),
    applied_on: requiredDate,
    next_due_on: optionalDate,
    batch_number: z.string().trim(),
    vet_name: z.string().trim(),
    clinic: z.string().trim(),
    notes: z.string().trim(),
  })
  .refine((v) => v.next_due_on === '' || v.next_due_on >= v.applied_on, {
    path: ['next_due_on'],
    message: t.validation.dueBeforeApplied,
  })

export type VaccinationValues = z.infer<typeof vaccinationSchema>

export const emptyVaccination = (): VaccinationValues => ({
  vaccine_name: '',
  applied_on: todayDateOnly(),
  next_due_on: '',
  batch_number: '',
  vet_name: '',
  clinic: '',
  notes: '',
})

export const toVaccinationRow = (v: VaccinationValues) => ({
  vaccine_name: v.vaccine_name,
  applied_on: v.applied_on,
  next_due_on: orNull(v.next_due_on),
  batch_number: orNull(v.batch_number),
  vet_name: orNull(v.vet_name),
  clinic: orNull(v.clinic),
  notes: orNull(v.notes),
})
