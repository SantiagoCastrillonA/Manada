import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import type { Tables } from '@/lib/database.types'
import { toRecordError } from '@/features/vaccinations/shared/records'
import { toVetVisitRow, type VetVisitValues } from './schemas'

export type VetVisit = Tables<'vet_visits'>

const key = (petId: string) => ['vet-visits', petId]

export function useVetVisits(petId: string) {
  return useQuery({
    queryKey: key(petId),
    queryFn: async (): Promise<VetVisit[]> => {
      const { data, error } = await supabase
        .from('vet_visits')
        .select('*')
        .eq('pet_id', petId)
        .order('visited_on', { ascending: false })
      if (error) throw toRecordError(error)
      return data
    },
  })
}

export function useSaveVetVisit(petId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, values }: { id?: string; values: VetVisitValues }) => {
      const row = toVetVisitRow(values)
      const { error } = id
        ? await supabase.from('vet_visits').update(row).eq('id', id)
        : await supabase.from('vet_visits').insert({ ...row, pet_id: petId })
      if (error) throw toRecordError(error)
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: key(petId) }),
  })
}

export function useDeleteVetVisit(petId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('vet_visits').delete().eq('id', id)
      if (error) throw toRecordError(error)
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: key(petId) }),
  })
}
