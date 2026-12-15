import { z } from 'zod'
import { fromInputValue, toInputValue } from '@/features/medications/datetime'
import { reminderStrings as t } from './strings'
import { FORM_UNITS, fromRecurrence, toRecurrence, type Recurrence } from './utils'

/** Schema depends on the household zone and on "now" (no past reminders). */
export const makeReminderSchema = (tz: string, now: () => Date = () => new Date()) =>
  z
    .object({
      pet_id: z.string().min(1, t.validation.petRequired),
      title: z.string().trim().min(1, t.validation.titleRequired).max(80, t.validation.titleMax),
      body: z.string().trim().max(500, t.validation.bodyMax),
      // datetime-local value (household wall time)
      at: z.string().min(1, t.validation.atRequired),
      repeat: z.enum(['none', 'every']),
      every: z.string().trim(),
      unit: z.enum(FORM_UNITS),
      // date-only value; the series ends at the end of that day
      ends_on: z.string(),
    })
    .superRefine((v, ctx) => {
      const issue = (path: string, message: string) =>
        ctx.addIssue({ code: 'custom', path: [path], message })
      if (v.at && fromInputValue(v.at, tz) <= now().toISOString()) issue('at', t.validation.atPast)
      if (v.repeat !== 'every') return
      const n = Number(v.every)
      if (!(v.every !== '' && Number.isInteger(n) && n >= 1 && n <= 999))
        issue('every', t.validation.every)
      if (v.ends_on && v.at && endOfDay(v.ends_on, tz) <= fromInputValue(v.at, tz))
        issue('ends_on', t.validation.endsAfter)
    })

export type ReminderValues = z.infer<ReturnType<typeof makeReminderSchema>>

const endOfDay = (date: string, tz: string) => fromInputValue(`${date}T23:59`, tz)

/** Form values -> DB columns (local times -> UTC in the household zone). */
export function toReminderRow(v: ReminderValues, tz: string) {
  const recurrence = toRecurrence(v)
  return {
    pet_id: v.pet_id,
    title: v.title,
    body: v.body === '' ? null : v.body,
    next_at: fromInputValue(v.at, tz),
    recurrence,
    ends_at: recurrence && v.ends_on ? endOfDay(v.ends_on, tz) : null,
  }
}

export function toFormValues(
  r: {
    pet_id: string
    title: string
    body: string | null
    next_at: string
    ends_at: string | null
  },
  recurrence: Recurrence | null,
  tz: string,
): ReminderValues {
  return {
    pet_id: r.pet_id,
    title: r.title,
    body: r.body ?? '',
    at: toInputValue(r.next_at, tz),
    ...fromRecurrence(recurrence),
    ends_on: r.ends_at ? toInputValue(r.ends_at, tz).slice(0, 10) : '',
  }
}
