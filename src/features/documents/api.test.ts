import { beforeEach, describe, expect, it, vi } from 'vitest'

const insert = vi.fn()
const uploadPetFile = vi.fn()
const removePetFile = vi.fn()
vi.mock('@/lib/supabase', () => ({ supabase: { from: () => ({ insert }) } }))
vi.mock('@/lib/storage', () => ({ uploadPetFile, removePetFile }))

const { saveDocument } = await import('./api')
const values = {
  kind: 'invoice',
  title: 'Factura',
  taken_on: '',
  vaccination_id: '',
  vet_visit_id: '',
} as const
const file = new File(['x'], 'a.png', { type: 'image/png' })

beforeEach(() => {
  vi.clearAllMocks()
  removePetFile.mockResolvedValue(undefined)
})

describe('saveDocument', () => {
  it('uploads then inserts with the real mime type and size', async () => {
    uploadPetFile.mockResolvedValue({ path: 'p1/a.webp', mime_type: 'image/webp', size_bytes: 123 })
    insert.mockResolvedValue({ error: null })
    await saveDocument('p1', file, { ...values })
    expect(insert).toHaveBeenCalledWith(
      expect.objectContaining({
        pet_id: 'p1',
        storage_path: 'p1/a.webp',
        mime_type: 'image/webp',
        size_bytes: 123,
      }),
    )
    expect(removePetFile).not.toHaveBeenCalled()
  })
  it('removes the uploaded file when the insert fails', async () => {
    uploadPetFile.mockResolvedValue({ path: 'p1/a.webp', mime_type: 'image/webp', size_bytes: 123 })
    insert.mockResolvedValue({ error: { code: '42501', message: 'denied' } })
    await expect(saveDocument('p1', file, { ...values })).rejects.toThrow('No tienes permiso')
    expect(removePetFile).toHaveBeenCalledWith('p1/a.webp')
  })
  it('does not insert when the upload fails and keeps validation messages', async () => {
    uploadPetFile.mockRejectedValue(new Error('El PDF pesa más de 5 MB.'))
    await expect(saveDocument('p1', file, { ...values })).rejects.toThrow(
      'El PDF pesa más de 5 MB.',
    )
    expect(insert).not.toHaveBeenCalled()
  })
})
