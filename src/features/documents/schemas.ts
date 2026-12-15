import { z } from 'zod'
import { docStrings as t } from './strings'

export const DOC_KINDS = ['vaccine_card', 'prescription', 'lab_result', 'invoice', 'other'] as const

export const docSchema = z.object({
  kind: z.enum(DOC_KINDS),
  title: z.string().trim().max(120, t.validation.titleMax),
  // '' = no date. Native date inputs emit yyyy-MM-dd.
  taken_on: z
    .string()
    .refine((v) => v === '' || /^\d{4}-\d{2}-\d{2}$/.test(v), t.validation.dateInvalid),
  vaccination_id: z.string(),
  vet_visit_id: z.string(),
})

export type DocValues = z.infer<typeof docSchema>

const orNull = (v: string) => (v === '' ? null : v)

export function toDocRow(v: DocValues) {
  return {
    kind: v.kind,
    title: orNull(v.title),
    taken_on: orNull(v.taken_on),
    vaccination_id: orNull(v.vaccination_id),
    vet_visit_id: orNull(v.vet_visit_id),
  }
}
