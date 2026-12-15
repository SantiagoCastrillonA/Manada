import imageCompression from 'browser-image-compression'

export const MAX_PDF_BYTES = 5_242_880 // 5 MB, same as the bucket limit

export const fileErrors = {
  type: 'Solo se permiten imágenes o archivos PDF.',
  pdfTooBig: 'El PDF pesa más de 5 MB.',
} as const

/** Throws a Spanish error for disallowed types or PDFs over 5 MB. */
export function validateUpload(file: Pick<File, 'type' | 'size'>): void {
  if (file.type === 'application/pdf') {
    if (file.size > MAX_PDF_BYTES) throw new Error(fileErrors.pdfTooBig)
    return
  }
  if (!file.type.startsWith('image/')) throw new Error(fileErrors.type)
}

/** Images become WebP (max side 1600px); PDFs pass through untouched. */
export async function compressImage(file: File): Promise<File> {
  validateUpload(file)
  if (file.type === 'application/pdf') return file
  return imageCompression(file, {
    maxWidthOrHeight: 1600,
    initialQuality: 0.75,
    fileType: 'image/webp',
    useWebWorker: true,
  })
}
