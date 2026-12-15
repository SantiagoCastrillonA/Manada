import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { fileErrors } from '@/lib/image-compression'
import { removePetFile, uploadPetFile } from '@/lib/storage'
import { supabase } from '@/lib/supabase'
import type { Tables } from '@/lib/database.types'
import { toDocRow, type DocValues } from './schemas'
import { docStrings } from './strings'

export type PetDocument = Tables<'documents'>

type Failure = { code?: string; statusCode?: string | number; message?: string } | null

/** Spanish Error for any PostgREST / Storage / validation failure. */
function toError(error: unknown): Error {
  const e = (error ?? {}) as NonNullable<Failure>
  const msg = e.message ?? ''
  if (Object.values<string>(fileErrors).includes(msg)) return new Error(msg)
  const s = docStrings.errors
  const text =
    e.code === '42501' || String(e.statusCode) === '403' || /row-level security/i.test(msg)
      ? s.forbidden
      : /failed to fetch|network/i.test(msg)
        ? s.network
        : s.generic
  return new Error(text, { cause: error })
}

const key = (petId: string) => ['documents', petId]

export function useDocuments(petId: string) {
  return useQuery({
    queryKey: key(petId),
    queryFn: async (): Promise<PetDocument[]> => {
      const { data, error } = await supabase
        .from('documents')
        .select('*')
        .eq('pet_id', petId)
        .order('created_at', { ascending: false })
      if (error) throw error
      return data
    },
  })
}

/** Uploads the file, then inserts the row. If the insert fails the uploaded file is removed. */
export async function saveDocument(petId: string, file: File, values: DocValues) {
  let uploaded: Awaited<ReturnType<typeof uploadPetFile>>
  try {
    uploaded = await uploadPetFile(petId, file)
  } catch (e) {
    throw toError(e)
  }
  const { error } = await supabase.from('documents').insert({
    ...toDocRow(values),
    pet_id: petId,
    storage_path: uploaded.path,
    mime_type: uploaded.mime_type,
    size_bytes: uploaded.size_bytes,
  })
  if (error) {
    await removePetFile(uploaded.path).catch(() => {}) // best effort: avoid orphans
    throw toError(error)
  }
}

export function useUploadDocument(petId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ file, values }: { file: File; values: DocValues }) =>
      saveDocument(petId, file, values),
    onSuccess: () => qc.invalidateQueries({ queryKey: key(petId) }),
  })
}

export function useUpdateDocument(petId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, values }: { id: string; values: DocValues }) => {
      const { error } = await supabase.from('documents').update(toDocRow(values)).eq('id', id)
      if (error) throw toError(error)
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: key(petId) }),
  })
}

/** Deletes the row first (RLS decides), then the file. */
export function useDeleteDocument(petId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (doc: PetDocument) => {
      const { error } = await supabase.from('documents').delete().eq('id', doc.id)
      if (error) throw toError(error)
      await removePetFile(doc.storage_path).catch(() => {})
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: key(petId) }),
  })
}

export type LinkOption = { id: string; label: string }

/** Vaccines of the pet, for the "linked to" select (direct query, only the needed columns). */
export function useVaccinationOptions(petId: string, enabled = true) {
  return useQuery({
    queryKey: ['document-vaccination-options', petId],
    enabled,
    queryFn: async (): Promise<LinkOption[]> => {
      const { data, error } = await supabase
        .from('vaccinations')
        .select('id, vaccine_name, applied_on')
        .eq('pet_id', petId)
        .order('applied_on', { ascending: false })
      if (error) throw error
      return data.map((v) => ({ id: v.id, label: `${v.vaccine_name} (${v.applied_on})` }))
    },
  })
}

export function useVisitOptions(petId: string) {
  return useQuery({
    queryKey: ['document-visit-options', petId],
    queryFn: async (): Promise<LinkOption[]> => {
      const { data, error } = await supabase
        .from('vet_visits')
        .select('id, reason, visited_on')
        .eq('pet_id', petId)
        .order('visited_on', { ascending: false })
      if (error) throw error
      return data.map((v) => ({ id: v.id, label: `${v.reason} (${v.visited_on})` }))
    },
  })
}
