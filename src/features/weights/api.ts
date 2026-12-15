import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import type { Tables } from '@/lib/database.types'
import { toRecordError } from '@/features/vaccinations/shared/records'
import { toWeightRow, type WeightValues } from './schemas'

export type WeightLog = Tables<'weight_logs'>

const key = (petId: string) => ['weights', petId]

export function useWeights(petId: string) {
  return useQuery({
    queryKey: key(petId),
    queryFn: async (): Promise<WeightLog[]> => {
      const { data, error } = await supabase
        .from('weight_logs')
        .select('*')
        .eq('pet_id', petId)
        .order('measured_on', { ascending: false })
      if (error) throw toRecordError(error)
      return data
    },
  })
}

export function useSaveWeight(petId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, values }: { id?: string; values: WeightValues }) => {
      const row = toWeightRow(values)
      const { error } = id
        ? await supabase.from('weight_logs').update(row).eq('id', id)
        : await supabase.from('weight_logs').insert({ ...row, pet_id: petId })
      if (error) throw toRecordError(error)
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: key(petId) }),
  })
}

export function useDeleteWeight(petId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('weight_logs').delete().eq('id', id)
      if (error) throw toRecordError(error)
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: key(petId) }),
  })
}
