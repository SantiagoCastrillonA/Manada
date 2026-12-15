import { describe, expect, it } from 'vitest'
import { format } from 'date-fns'
import { runoutDate } from './runout'

const base = {
  started_on: '2026-12-01',
  daily_amount: 200,
  amount_unit: 'g',
  package_size: 3,
  package_unit: 'kg',
}
const day = (d: Date | null) => (d ? format(d, 'yyyy-MM-dd') : null)

describe('runoutDate', () => {
  it('converts g and kg', () => {
    expect(day(runoutDate(base))).toBe('2026-12-16') // 3000 g / 200 g = 15 days
  })
  it('works with equal unrelated units', () => {
    expect(
      day(
        runoutDate({
          ...base,
          amount_unit: 'tazas',
          package_unit: 'Tazas',
          package_size: 30,
          daily_amount: 2,
        }),
      ),
    ).toBe('2026-12-16')
  })
  it('returns null for incompatible or missing data', () => {
    expect(runoutDate({ ...base, amount_unit: 'tazas' })).toBeNull()
    expect(runoutDate({ ...base, amount_unit: 'ml' })).toBeNull()
    expect(runoutDate({ ...base, package_size: null })).toBeNull()
    expect(runoutDate({ ...base, daily_amount: 0 })).toBeNull()
    expect(runoutDate({ ...base, package_unit: null })).toBeNull()
  })
})
