import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import type { Database, Tables } from '@/lib/database.types'
import { toMedRow, type MedValues } from './schemas'
import { medStrings } from './strings'

export type Medication = Tables<'medications'>
export type MedLogStatus = Database['public']['Enums']['med_log_status']
export type MedicationLog = Tables<'medication_logs'> & {
  profiles: { display_name: string } | null
}

/** Mutations throw Error(message) with the Spanish text so callers just show error.message. */
function unwrap<T>({
  data,
  error,
}: {
  data: T
  error: { code?: string; message?: string } | null
}) {
  if (!error) return data
  const e = medStrings.errors
  const msg =
    error.code === '42501'
      ? e.forbidden
      : /failed to fetch|network/i.test(error.message ?? '')
        ? e.network
        : e.generic
  throw new Error(msg, { cause: error })
}

const medKey = (petId: string) => ['medications', petId]
const logKey = (petId: string) => ['medication-logs', petId]

export function useMedications(petId: string) {
  return useQuery({
    queryKey: medKey(petId),
    queryFn: async (): Promise<Medication[]> => {
      const { data, error } = await supabase
        .from('medications')
        .select('*')
        .eq('pet_id', petId)
        .order('starts_at', { ascending: false })
      if (error) throw error
      return data
    },
  })
}

/** All dose logs of the pet (newest first) with who gave them; grouped per medication client-side. */
export function useMedicationLogs(petId: string) {
  return useQuery({
    queryKey: logKey(petId),
    queryFn: async (): Promise<MedicationLog[]> => {
      const { data, error } = await supabase
        .from('medication_logs')
        .select('*, profiles!medication_logs_given_by_fkey(display_name)')
        .eq('pet_id', petId)
        .order('given_at', { ascending: false })
        .limit(500)
      if (error) throw error
      return data
    },
  })
}

export function useCreateMedication(petId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ values, tz }: { values: MedValues; tz: string }) =>
      unwrap(await supabase.from('medications').insert({ ...toMedRow(values, tz), pet_id: petId })),
    onSuccess: () => qc.invalidateQueries({ queryKey: medKey(petId) }),
  })
}

export function useUpdateMedication(petId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({
      id,
      values,
      tz,
      active,
    }: {
      id: string
      values?: MedValues
      tz?: string
      active?: boolean
    }) =>
      unwrap(
        await supabase
          .from('medications')
          .update({
            ...(values && toMedRow(values, tz!)),
            ...(active !== undefined && { active }),
          })
          .eq('id', id),
      ),
    onSuccess: () => qc.invalidateQueries({ queryKey: medKey(petId) }),
  })
}

export function useDeleteMedication(petId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) =>
      unwrap(await supabase.from('medications').delete().eq('id', id)),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: medKey(petId) })
      qc.invalidateQueries({ queryKey: logKey(petId) })
    },
  })
}

export function useCreateLog(petId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (log: {
      medication_id: string
      status: MedLogStatus
      given_at: string
      given_by: string
      notes: string | null
    }) => unwrap(await supabase.from('medication_logs').insert({ ...log, pet_id: petId })),
    onSuccess: () => qc.invalidateQueries({ queryKey: logKey(petId) }),
  })
}

export function useDeleteLog(petId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) =>
      unwrap(await supabase.from('medication_logs').delete().eq('id', id)),
    onSuccess: () => qc.invalidateQueries({ queryKey: logKey(petId) }),
  })
}
