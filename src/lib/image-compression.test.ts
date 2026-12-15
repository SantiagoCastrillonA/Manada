import { describe, expect, it } from 'vitest'
import { MAX_PDF_BYTES, fileErrors, validateUpload } from './image-compression'

describe('validateUpload', () => {
  it('accepts images and PDFs up to 5 MB', () => {
    expect(() => validateUpload({ type: 'image/jpeg', size: 20_000_000 })).not.toThrow()
    expect(() => validateUpload({ type: 'application/pdf', size: MAX_PDF_BYTES })).not.toThrow()
  })
  it('rejects PDFs over 5 MB', () => {
    expect(() => validateUpload({ type: 'application/pdf', size: MAX_PDF_BYTES + 1 })).toThrow(
      fileErrors.pdfTooBig,
    )
  })
  it('rejects other types', () => {
    expect(() => validateUpload({ type: 'text/plain', size: 10 })).toThrow(fileErrors.type)
    expect(() => validateUpload({ type: '', size: 10 })).toThrow(fileErrors.type)
  })
})
