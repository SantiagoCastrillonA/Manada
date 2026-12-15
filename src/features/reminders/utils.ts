import { addDays, format, parseISO } from 'date-fns'
import { es } from 'date-fns/locale'
import { formatInTimeZone } from 'date-fns-tz'
import type { Json } from '@/lib/database.types'
import { reminderStrings as t } from './strings'

const UNITS = ['minute', 'hour', 'day', 'week', 'month', 'year'] as const
export type RecurrenceUnit = (typeof UNITS)[number]
export type Recurrence = { unit: RecurrenceUnit; every: number }

/** Units the form offers (minutes only exist on rows created elsewhere). */
export const FORM_UNITS = ['hour', 'day', 'week', 'month', 'year'] as const
export type FormUnit = (typeof FORM_UNITS)[number]
export type RepeatForm = { repeat: 'none' | 'every'; every: string; unit: FormUnit }

/** jsonb -> Recurrence, null when absent or malformed. */
export function parseRecurrence(json: Json | null): Recurrence | null {
  if (!json || typeof json !== 'object' || Array.isArray(json)) return null
  const { unit, every } = json
  if (!UNITS.includes(unit as RecurrenceUnit) || !Number.isInteger(every) || (every as number) < 1)
    return null
  return { unit: unit as RecurrenceUnit, every: every as number }
}

export const describeRecurrence = (r: Recurrence) => t.recurrence[r.unit](r.every)

export function toRecurrence(f: RepeatForm): Recurrence | null {
  return f.repeat === 'every' ? { unit: f.unit, every: Number(f.every) } : null
}

export function fromRecurrence(r: Recurrence | null): RepeatForm {
  // shortcut: minute series cannot be created in the UI; editing one shows hours, upgrade if they ever exist.
  if (!r || r.unit === 'minute') return { repeat: 'none', every: '1', unit: 'day' }
  return { repeat: 'every', every: String(r.every), unit: r.unit }
}

/** Pet-detail tab slug for each generated reminder source. */
const SOURCE_TAB: Record<string, string> = {
  vaccination: 'vacunas',
  deworming: 'desparasitacion',
  medication: 'medicamentos',
  vet_visit: 'visitas',
  diet: 'comida',
}
export const petLink = (petId: string, sourceType: string | null) =>
  `/mascotas/${petId}${sourceType && SOURCE_TAB[sourceType] ? `/${SOURCE_TAB[sourceType]}` : ''}`

/** When the user will actually be notified: a snooze overrides the schedule. */
export const effectiveAt = (r: { next_at: string; snoozed_until: string | null }) =>
  r.snoozed_until ?? r.next_at

const upperFirst = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
const dayKey = (iso: string | Date, tz: string) => formatInTimeZone(iso, tz, 'yyyy-MM-dd')

/** Groups by calendar day, each item judged in ITS household zone (so "Hoy" is per zone). */
export function groupByDay<T extends { at: string; tz: string }>(items: T[], now: Date) {
  const groups = new Map<string, { key: string; label: string; items: T[] }>()
  for (const item of [...items].sort((a, b) => a.at.localeCompare(b.at))) {
    const key = dayKey(item.at, item.tz)
    const today = dayKey(now, item.tz)
    const tomorrow = format(addDays(parseISO(today), 1), 'yyyy-MM-dd')
    const label =
      key === today
        ? t.today
        : key === tomorrow
          ? t.tomorrow
          : upperFirst(format(parseISO(key), "EEEE d 'de' MMMM", { locale: es }))
    // Same date can be "Hoy" in one zone and "Mañana" in another: separate groups.
    const group = groups.get(`${key}|${label}`) ?? { key, label, items: [] }
    group.items.push(item)
    groups.set(`${key}|${label}`, group)
  }
  return [...groups.values()].sort(
    (a, b) => a.key.localeCompare(b.key) || a.label.localeCompare(b.label),
  )
}

export const formatTime = (iso: string, tz: string) => formatInTimeZone(iso, tz, 'HH:mm')
