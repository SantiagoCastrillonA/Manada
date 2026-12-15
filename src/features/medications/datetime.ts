import { es } from 'date-fns/locale'
import { formatInTimeZone, fromZonedTime } from 'date-fns-tz'

/** UTC ISO -> value for <input type="datetime-local"> in the household time zone. */
export const toInputValue = (iso: string, tz: string) =>
  formatInTimeZone(iso, tz, "yyyy-MM-dd'T'HH:mm")

/** <input type="datetime-local"> value, read as household-zone wall time -> UTC ISO. */
export const fromInputValue = (local: string, tz: string) => fromZonedTime(local, tz).toISOString()

export const formatDateTime = (iso: string, tz: string) =>
  formatInTimeZone(iso, tz, 'd MMM yyyy, HH:mm', { locale: es })
