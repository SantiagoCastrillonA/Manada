import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import type { Tables } from '@/lib/database.types'
import { toReminderRow, type ReminderValues } from './schemas'
import { reminderStrings } from './strings'
import { decideDose } from './dose-decision'

export type Reminder = Tables<'reminders'> & {
  pets: { name: string; photo_path: string | null } | null
  households: { name: string; timezone: string } | null
}

const SELECT = '*, pets(name, photo_path), households(name, timezone)'
const WEEK_MS = 7 * 24 * 3_600_000

/** Mutations throw Error(message) with the Spanish text so callers just show error.message. */
function unwrap<T>({
  data,
  error,
}: {
  data: T
  error: { code?: string; message?: string } | null
}) {
  if (!error) return data
  const e = reminderStrings.errors
  const msg =
    error.code === '42501'
      ? e.forbidden
      : /failed to fetch|network/i.test(error.message ?? '')
        ? e.network
        : e.generic
  throw new Error(msg, { cause: error })
}

/** Active reminders of every household of the user (RLS filters) firing within the next 7 days. */
export function useUpcomingReminders(userId: string | undefined) {
  return useQuery({
    queryKey: ['reminders', 'upcoming', userId],
    enabled: !!userId,
    queryFn: async (): Promise<Reminder[]> => {
      const end = new Date(Date.now() + WEEK_MS).toISOString()
      const { data, error } = await supabase
        .from('reminders')
        .select(SELECT)
        .eq('active', true)
        // A snooze overrides next_at (which was already advanced when it fired).
        .or(`snoozed_until.lte.${end},and(snoozed_until.is.null,next_at.lte.${end})`)
        .order('next_at')
      if (error) throw error
      return data
    },
  })
}

export function useReminder(id: string | undefined) {
  return useQuery({
    queryKey: ['reminders', 'one', id],
    enabled: !!id,
    queryFn: async (): Promise<Reminder | null> => {
      const { data, error } = await supabase
        .from('reminders')
        .select(SELECT)
        .eq('id', id!)
        .maybeSingle()
      if (error) throw error
      return data
    },
  })
}

export function useCreateReminder(householdId: string, userId: string, tz: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (values: ReminderValues) =>
      unwrap(
        await supabase.from('reminders').insert({
          ...toReminderRow(values, tz),
          kind: 'custom',
          household_id: householdId,
          created_by: userId,
        }),
      ),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['reminders'] }),
  })
}

export function useUpdateReminder(id: string, tz: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (values: ReminderValues) =>
      unwrap(
        await supabase
          .from('reminders')
          // A new schedule cancels any pending snooze and re-arms a fired one-off.
          .update({ ...toReminderRow(values, tz), snoozed_until: null, active: true })
          .eq('id', id),
      ),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['reminders'] }),
  })
}

export function useDeleteReminder() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) =>
      unwrap(await supabase.from('reminders').delete().eq('id', id)),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['reminders'] }),
  })
}

/** Logs the dose of a medication reminder unless someone already did in the last 5 minutes. */
export async function giveDoseFromReminder(reminder: Reminder, now = new Date()) {
  const since = new Date(now.getTime() - 5 * 60_000).toISOString()
  const { data: recent, error } = await supabase
    .from('medication_logs')
    .select('given_at, profiles!medication_logs_given_by_fkey(display_name)')
    .eq('medication_id', reminder.source_id!)
    .eq('status', 'given')
    .gte('given_at', since)
    .order('given_at', { ascending: false })
    .limit(1)
  if (error) throw error
  const last = recent[0]
  const decision = decideDose(
    last ? { given_at: last.given_at, name: last.profiles?.display_name ?? null } : null,
    now,
  )
  if (decision.type === 'log')
    unwrap(await supabase.rpc('log_dose_from_reminder', { p_reminder_id: reminder.id }))
  return decision
}

export async function snoozeReminder(id: string, minutes = 15): Promise<string> {
  return unwrap(await supabase.rpc('snooze_reminder', { p_reminder_id: id, p_minutes: minutes }))!
}

export async function myDisplayName(userId: string): Promise<string | null> {
  const { data } = await supabase
    .from('profiles')
    .select('display_name')
    .eq('id', userId)
    .maybeSingle()
  return data?.display_name ?? null
}
