import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import type { Tables } from '@/lib/database.types'
import { toRecordError } from '@/features/vaccinations/shared/records'
import { toDewormingRow, type DewormingValues } from './schemas'

export type Deworming = Tables<'dewormings'>

const key = (petId: string) => ['dewormings', petId]

export function useDewormings(petId: string) {
  return useQuery({
    queryKey: key(petId),
    queryFn: async (): Promise<Deworming[]> => {
      const { data, error } = await supabase
        .from('dewormings')
        .select('*')
        .eq('pet_id', petId)
        .order('applied_on', { ascending: false })
      if (error) throw toRecordError(error)
      return data
    },
  })
}

export function useSaveDeworming(petId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, values }: { id?: string; values: DewormingValues }) => {
      const row = toDewormingRow(values)
      const { error } = id
        ? await supabase.from('dewormings').update(row).eq('id', id)
        : await supabase.from('dewormings').insert({ ...row, pet_id: petId })
      if (error) throw toRecordError(error)
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: key(petId) }),
  })
}

export function useDeleteDeworming(petId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('dewormings').delete().eq('id', id)
      if (error) throw toRecordError(error)
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: key(petId) }),
  })
}
