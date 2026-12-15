import { z } from 'zod'
import { format, parseISO } from 'date-fns'
import { es } from 'date-fns/locale'

/**
 * Shared helpers for per-pet health records (vaccinations, dewormings, vet visits, weights).
 * Lives under vaccinations/ only to keep the change inside the feature folders.
 */

export const recordStrings = {
  loading: 'Cargando…',
  loadError: 'No pudimos cargar los registros. Inténtalo de nuevo.',
  retry: 'Reintentar',
  edit: 'Editar',
  delete: 'Eliminar',
  cancel: 'Cancelar',
  save: 'Guardar',
  saved: 'Guardado.',
  deleted: 'Eliminado.',
  dueNext: 'Próxima',
  overdue: 'Vencida',
  notes: 'Notas',
  dateInvalid: 'Elige una fecha válida.',
  errors: {
    generic: 'Algo salió mal. Inténtalo de nuevo.',
    forbidden: 'No tienes permiso para hacer esto',
    network: 'Sin conexión. Revisa tu internet e inténtalo de nuevo.',
  },
}

/** Supabase error -> Error with a Spanish message (42501 = RLS denied). */
export function toRecordError(error: { code?: string; message?: string }): Error {
  const e = recordStrings.errors
  const msg =
    error.code === '42501'
      ? e.forbidden
      : /failed to fetch|network/i.test(error.message ?? '')
        ? e.network
        : e.generic
  return new Error(msg, { cause: error })
}

/** Date-only columns ('yyyy-MM-dd') are parsed as local dates: never new Date(string), which is UTC. */
export const formatDateOnly = (d: string) => format(parseISO(d), "d 'de' MMM yyyy", { locale: es })
export const todayDateOnly = () => format(new Date(), 'yyyy-MM-dd')

/** ISO date strings compare lexicographically; no timezone involved. */
export function dueState(
  next: string | null,
  today = todayDateOnly(),
): 'none' | 'overdue' | 'upcoming' {
  if (!next) return 'none'
  return next < today ? 'overdue' : 'upcoming'
}

export const orNull = (v: string) => (v === '' ? null : v)

const isDate = (v: string) => /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(parseISO(v).getTime())

export const requiredDate = z.string().refine(isDate, recordStrings.dateInvalid)
export const optionalDate = z
  .string()
  .refine((v) => v === '' || isDate(v), recordStrings.dateInvalid)
