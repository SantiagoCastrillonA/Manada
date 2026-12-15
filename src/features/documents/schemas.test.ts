import { describe, expect, it } from 'vitest'
import { docSchema, toDocRow } from './schemas'

const ok = { kind: 'prescription', title: '', taken_on: '', vaccination_id: '', vet_visit_id: '' }

describe('docSchema', () => {
  it('accepts empty optional fields and maps them to null', () => {
    expect(docSchema.safeParse(ok).success).toBe(true)
    expect(toDocRow(ok as never)).toMatchObject({
      title: null,
      taken_on: null,
      vaccination_id: null,
    })
  })
  it('rejects unknown kinds, long titles and bad dates', () => {
    expect(docSchema.safeParse({ ...ok, kind: 'x' }).success).toBe(false)
    expect(docSchema.safeParse({ ...ok, title: 'a'.repeat(121) }).success).toBe(false)
    expect(docSchema.safeParse({ ...ok, taken_on: '15/12/2026' }).success).toBe(false)
  })
})
