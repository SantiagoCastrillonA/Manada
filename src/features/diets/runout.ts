import { addDays, parseISO } from 'date-fns'

// Units that share a base unit. Anything else is only comparable when both strings are equal.
const UNITS: Record<string, [family: string, factor: number]> = {
  g: ['mass', 1],
  kg: ['mass', 1000],
  ml: ['volume', 1],
  l: ['volume', 1000],
}

/** Estimated date the package runs out (yyyy-MM-dd based, no time zone), or null if not comparable. */
export function runoutDate(d: {
  started_on: string
  daily_amount: number | null
  amount_unit: string | null
  package_size: number | null
  package_unit: string | null
}): Date | null {
  const { daily_amount: daily, package_size: size } = d
  if (!daily || !size || daily <= 0 || size <= 0 || !d.amount_unit || !d.package_unit) return null
  const a = d.amount_unit.trim().toLowerCase()
  const p = d.package_unit.trim().toLowerCase()
  const ua = UNITS[a]
  const up = UNITS[p]
  let days: number
  if (ua && up) {
    if (ua[0] !== up[0]) return null
    days = (size * up[1]) / (daily * ua[1])
  } else if (a === p) days = size / daily
  else return null
  return addDays(parseISO(d.started_on), Math.floor(days))
}
