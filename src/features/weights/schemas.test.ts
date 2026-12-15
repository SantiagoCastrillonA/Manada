import { describe, expect, it } from 'vitest'
import { emptyWeight, sortWeightsAsc, toWeightRow, weightSchema } from './schemas'

const ok = { ...emptyWeight(), weight_kg: '4.25', measured_on: '2026-03-01' }

describe('weightSchema', () => {
  it('accepts up to 3 decimals, dot or comma', () => {
    expect(weightSchema.safeParse(ok).success).toBe(true)
    expect(weightSchema.safeParse({ ...ok, weight_kg: '4,125' }).success).toBe(true)
    expect(weightSchema.safeParse({ ...ok, weight_kg: '4.1255' }).success).toBe(false)
  })
  it('rejects empty, zero, negative and too large', () => {
    for (const w of ['', '0', '0.000', '-1', 'abc', '1000'])
      expect(weightSchema.safeParse({ ...ok, weight_kg: w }).success).toBe(false)
  })
  it('converts to a number', () => {
    expect(toWeightRow({ ...ok, weight_kg: '4,5' })).toMatchObject({ weight_kg: 4.5, notes: null })
  })
})

describe('sortWeightsAsc', () => {
  it('orders by date ascending without mutating', () => {
    const input = [
      { measured_on: '2026-03-01' },
      { measured_on: '2026-01-01' },
      { measured_on: '2026-02-01' },
    ]
    expect(sortWeightsAsc(input).map((x) => x.measured_on)).toEqual([
      '2026-01-01',
      '2026-02-01',
      '2026-03-01',
    ])
    expect(input[0].measured_on).toBe('2026-03-01')
  })
})
