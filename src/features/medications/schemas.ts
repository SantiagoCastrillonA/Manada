import { z } from 'zod'
import { fromInputValue } from './datetime'
import { medStrings as t } from './strings'

export const SCHEDULES = ['interval', 'as_needed', 'once'] as const

export const medSchema = z
  .object({
    name: z.string().trim().min(1, t.validation.nameRequired).max(80, t.validation.nameMax),
    dose_amount: z
      .string()
      .trim()
      .refine(
        (v) => v === '' || (Number.isFinite(Number(v)) && Number(v) > 0),
        t.validation.doseInvalid,
      ),
    dose_unit: z.string().trim(),
    route: z.string().trim(),
    schedule_type: z.enum(SCHEDULES),
    interval_hours: z.string().trim(),
    // datetime-local values (household wall time), yyyy-MM-ddTHH:mm
    starts_at: z.string().min(1, t.validation.startsRequired),
    ends_at: z.string(),
    instructions: z.string().trim(),
    prescribed_by: z.string().trim(),
  })
  .superRefine((v, ctx) => {
    const n = Number(v.interval_hours)
    if (
      v.schedule_type === 'interval' &&
      !(v.interval_hours !== '' && Number.isInteger(n) && n > 0)
    )
      ctx.addIssue({
        code: 'custom',
        path: ['interval_hours'],
        message: t.validation.intervalRequired,
      })
    if (v.ends_at && v.starts_at && v.ends_at <= v.starts_at)
      ctx.addIssue({ code: 'custom', path: ['ends_at'], message: t.validation.endsAfterStart })
  })

export type MedValues = z.infer<typeof medSchema>

const orNull = (v: string) => (v === '' ? null : v)

/** Form values -> DB columns ('' -> null, local datetimes -> UTC in the household zone). */
export function toMedRow(v: MedValues, tz: string) {
  return {
    name: v.name,
    dose_amount: v.dose_amount === '' ? null : Number(v.dose_amount),
    dose_unit: orNull(v.dose_unit),
    route: orNull(v.route),
    schedule_type: v.schedule_type,
    interval_hours: v.schedule_type === 'interval' ? Number(v.interval_hours) : null,
    starts_at: fromInputValue(v.starts_at, tz),
    ends_at: v.ends_at ? fromInputValue(v.ends_at, tz) : null,
    instructions: orNull(v.instructions),
    prescribed_by: orNull(v.prescribed_by),
  }
}
