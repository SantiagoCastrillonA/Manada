import { formatInTimeZone } from 'date-fns-tz'
import { es } from 'date-fns/locale'
import { dietStrings } from '@/features/diets/strings'
import { medStrings } from '@/features/medications/strings'
import { petStrings as t } from './strings'

/** Joins the truthy parts ("a · b"); empty string when none. */
export const joinParts = (parts: (string | number | null | undefined | false)[], sep = ' · ') =>
  parts.filter((p) => p !== null && p !== undefined && p !== false && p !== '').join(sep)

type Med = {
  schedule_type: 'interval' | 'as_needed' | 'once'
  interval_hours: number | null
  starts_at: string
  ends_at: string | null
}

export const medicationFrequency = (m: Pick<Med, 'schedule_type' | 'interval_hours'>) =>
  m.schedule_type === 'interval' && m.interval_hours
    ? medStrings.summary.every(m.interval_hours)
    : medStrings.schedule[m.schedule_type]

const day = (iso: string, tz: string) => formatInTimeZone(iso, tz, 'd MMM yyyy', { locale: es })

/** timestamptz bounds shown as calendar days in the household zone. */
export const medicationPeriod = (m: Pick<Med, 'starts_at' | 'ends_at'>, tz: string) =>
  `${day(m.starts_at, tz)} – ${m.ends_at ? day(m.ends_at, tz) : t.sheet.ongoing}`

export const dietSummary = (d: {
  food_name: string
  brand: string | null
  food_type: keyof typeof dietStrings.foodType
  daily_amount: number | null
  amount_unit: string | null
  meals_per_day: number | null
}) =>
  joinParts([
    d.food_name,
    d.brand,
    dietStrings.foodType[d.food_type],
    d.daily_amount !== null && `${d.daily_amount} ${d.amount_unit ?? ''}`.trim(),
    d.meals_per_day !== null && t.sheet.mealsPerDay(d.meals_per_day),
  ])

export const generatedAt = (now: Date, tz: string) =>
  formatInTimeZone(now, tz, "d 'de' MMMM 'de' yyyy, HH:mm", { locale: es })
