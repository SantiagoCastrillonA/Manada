import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import type { Tables } from '@/lib/database.types'
import { toRecordError } from './shared/records'
import { toVaccinationRow, type VaccinationValues } from './schemas'

export type Vaccination = Tables<'vaccinations'>

const key = (petId: string) => ['vaccinations', petId]

export function useVaccinations(petId: string) {
  return useQuery({
    queryKey: key(petId),
    queryFn: async (): Promise<Vaccination[]> => {
      const { data, error } = await supabase
        .from('vaccinations')
        .select('*')
        .eq('pet_id', petId)
        .order('applied_on', { ascending: false })
      if (error) throw toRecordError(error)
      return data
    },
  })
}

export function useSaveVaccination(petId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, values }: { id?: string; values: VaccinationValues }) => {
      const row = toVaccinationRow(values)
      const { error } = id
        ? await supabase.from('vaccinations').update(row).eq('id', id)
        : await supabase.from('vaccinations').insert({ ...row, pet_id: petId })
      if (error) throw toRecordError(error)
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: key(petId) }),
  })
}

export function useDeleteVaccination(petId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('vaccinations').delete().eq('id', id)
      if (error) throw toRecordError(error)
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: key(petId) }),
  })
}
