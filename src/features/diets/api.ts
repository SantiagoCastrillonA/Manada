import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import type { Tables } from '@/lib/database.types'
import { toDietRow, type DietValues } from './schemas'
import { dietStrings } from './strings'

export type Diet = Tables<'diets'>

/** Mutations throw Error(message) with the Spanish text so callers just show error.message. */
function unwrap<T>({
  data,
  error,
}: {
  data: T
  error: { code?: string; message?: string } | null
}) {
  if (!error) return data
  const e = dietStrings.errors
  const msg =
    error.code === '42501'
      ? e.forbidden
      : /failed to fetch|network/i.test(error.message ?? '')
        ? e.network
        : e.generic
  throw new Error(msg, { cause: error })
}

const key = (petId: string) => ['diets', petId]

export function useDiets(petId: string) {
  return useQuery({
    queryKey: key(petId),
    queryFn: async (): Promise<Diet[]> => {
      const { data, error } = await supabase
        .from('diets')
        .select('*')
        .eq('pet_id', petId)
        .order('started_on', { ascending: false })
        .order('created_at', { ascending: false })
      if (error) throw error
      return data
    },
  })
}

/** Creates a diet; `closeIds` (open diets) get ended_on = the new started_on first. Reverted if the insert fails. */
export function useCreateDiet(petId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ values, closeIds }: { values: DietValues; closeIds: string[] }) => {
      if (closeIds.length)
        unwrap(
          await supabase.from('diets').update({ ended_on: values.started_on }).in('id', closeIds),
        )
      const res = await supabase.from('diets').insert({ ...toDietRow(values), pet_id: petId })
      if (res.error && closeIds.length)
        await supabase.from('diets').update({ ended_on: null }).in('id', closeIds)
      return unwrap(res)
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: key(petId) }),
  })
}

export function useUpdateDiet(petId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({
      id,
      values,
      ended_on,
    }: {
      id: string
      values?: DietValues
      ended_on?: string
    }) =>
      unwrap(
        await supabase
          .from('diets')
          .update({ ...(values && toDietRow(values)), ...(ended_on && { ended_on }) })
          .eq('id', id),
      ),
    onSuccess: () => qc.invalidateQueries({ queryKey: key(petId) }),
  })
}

export function useDeleteDiet(petId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) => unwrap(await supabase.from('diets').delete().eq('id', id)),
    onSuccess: () => qc.invalidateQueries({ queryKey: key(petId) }),
  })
}
