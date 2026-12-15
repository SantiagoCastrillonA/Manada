import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import type { Database, Tables } from '@/lib/database.types'
import { toPetRow, type PetValues } from './schemas'
import { petStrings } from './strings'

export type PetSpecies = Database['public']['Enums']['pet_species']
export type Pet = Tables<'pets'>

/** Mutations throw Error(message) with the Spanish text so callers just show error.message. */
function unwrap<T>({
  data,
  error,
}: {
  data: T
  error: { code?: string; message?: string } | null
}) {
  if (!error) return data
  const e = petStrings.errors
  const msg =
    error.code === '42501'
      ? e.forbidden
      : /failed to fetch|network/i.test(error.message ?? '')
        ? e.network
        : e.generic
  throw new Error(msg, { cause: error })
}

export function usePets(householdId: string | undefined, { includeArchived = false } = {}) {
  return useQuery({
    queryKey: ['pets', householdId, { includeArchived }],
    enabled: !!householdId,
    queryFn: async (): Promise<Pet[]> => {
      let q = supabase.from('pets').select('*').eq('household_id', householdId!)
      if (!includeArchived) q = q.is('archived_at', null)
      const { data, error } = await q.order('name')
      if (error) throw error
      return data
    },
  })
}

export function usePet(id: string | undefined) {
  return useQuery({
    queryKey: ['pet', id],
    enabled: !!id,
    queryFn: async (): Promise<Pet | null> => {
      const { data, error } = await supabase.from('pets').select('*').eq('id', id!).maybeSingle()
      if (error) throw error
      return data
    },
  })
}

export function useCreatePet(householdId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (values: PetValues): Promise<Pet> =>
      unwrap(
        await supabase
          .from('pets')
          .insert({ ...toPetRow(values), household_id: householdId })
          .select()
          .single(),
      )!,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['pets'] }),
  })
}

export function useUpdatePet() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({
      id,
      values,
      photo_path,
    }: {
      id: string
      values?: PetValues
      photo_path?: string | null
    }) =>
      unwrap(
        await supabase
          .from('pets')
          .update({
            ...(values && toPetRow(values)),
            ...(photo_path !== undefined && { photo_path }),
          })
          .eq('id', id),
      ),
    onSuccess: (_, { id }) => {
      qc.invalidateQueries({ queryKey: ['pets'] })
      qc.invalidateQueries({ queryKey: ['pet', id] })
    },
  })
}

function useSetArchived(id: string, archived: boolean) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async () =>
      unwrap(
        await supabase
          .from('pets')
          .update({ archived_at: archived ? new Date().toISOString() : null })
          .eq('id', id),
      ),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['pets'] })
      qc.invalidateQueries({ queryKey: ['pet', id] })
    },
  })
}

export const useArchivePet = (id: string) => useSetArchived(id, true)
export const useUnarchivePet = (id: string) => useSetArchived(id, false)
