import { differenceInMonths, parseISO } from 'date-fns'
import { petStrings } from './strings'

/** Human age from a `date` column (yyyy-MM-dd, no timezone conversion). */
export function petAge(birthDate: string, now: Date = new Date()): string {
  const months = differenceInMonths(now, parseISO(birthDate))
  if (months < 1) return petStrings.age.lessThanMonth
  const years = Math.floor(months / 12)
  const rest = months % 12
  if (years === 0) return petStrings.age.months(rest)
  const y = petStrings.age.years(years)
  return rest ? `${y} y ${petStrings.age.months(rest)}` : y
}
