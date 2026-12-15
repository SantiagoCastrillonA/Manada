import { useQuery } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import { compressImage } from '@/lib/image-compression'

export const BUCKET = 'pet-files'
const SIGNED_URL_SECONDS = 3600

export type UploadedFile = { path: string; mime_type: string; size_bytes: number }

/** Compresses (images) and uploads to `{petId}/...`. Avatars reuse `{petId}/avatar.webp` (upsert). */
export async function uploadPetFile(
  petId: string,
  file: File,
  { avatar = false }: { avatar?: boolean } = {},
): Promise<UploadedFile> {
  const ready = await compressImage(file)
  const isPdf = ready.type === 'application/pdf'
  const path = avatar
    ? `${petId}/avatar.webp`
    : `${petId}/${crypto.randomUUID()}.${isPdf ? 'pdf' : 'webp'}`
  const { error } = await supabase.storage
    .from(BUCKET)
    .upload(path, ready, { contentType: ready.type, upsert: avatar })
  if (error) throw error
  return { path, mime_type: ready.type, size_bytes: ready.size }
}

export async function removePetFile(path: string): Promise<void> {
  const { error } = await supabase.storage.from(BUCKET).remove([path])
  if (error) throw error
}

/** Signed URL valid 1h; cached 50 min so it is refreshed before expiring. */
export function usePetFileUrl(path: string | null | undefined) {
  return useQuery({
    queryKey: ['pet-file-url', path],
    enabled: !!path,
    staleTime: 50 * 60 * 1000,
    queryFn: async () => {
      const { data, error } = await supabase.storage
        .from(BUCKET)
        .createSignedUrl(path!, SIGNED_URL_SECONDS)
      if (error) throw error
      return data.signedUrl
    },
  })
}
