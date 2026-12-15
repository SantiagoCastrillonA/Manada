import { describe, expect, it } from 'vitest'
import { emptyDeworming, dewormingSchema, toDewormingRow } from './schemas'

const ok = { ...emptyDeworming(), product: 'Drontal', applied_on: '2026-03-01' }

describe('dewormingSchema', () => {
  it('requires a product', () => {
    expect(dewormingSchema.safeParse(emptyDeworming()).success).toBe(false)
    expect(dewormingSchema.safeParse(ok).success).toBe(true)
  })
  it('only accepts known kinds', () => {
    expect(dewormingSchema.safeParse({ ...ok, kind: 'both' }).success).toBe(true)
    expect(dewormingSchema.safeParse({ ...ok, kind: 'x' }).success).toBe(false)
  })
  it('rejects next_due_on before applied_on', () => {
    expect(dewormingSchema.safeParse({ ...ok, next_due_on: '2026-02-01' }).success).toBe(false)
  })
  it('maps empty strings to null', () => {
    expect(toDewormingRow(ok)).toMatchObject({ next_due_on: null, notes: null })
  })
})
