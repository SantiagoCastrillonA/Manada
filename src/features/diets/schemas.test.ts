import { describe, expect, it } from 'vitest'
import { dietSchema, toDietRow, type DietValues } from './schemas'

const ok: DietValues = {
  food_name: 'Croquetas',
  brand: '',
  food_type: 'dry',
  daily_amount: '200',
  amount_unit: 'g',
  meals_per_day: '2',
  started_on: '2026-12-01',
  ended_on: '',
  package_size: '',
  package_unit: '',
  notes: '',
}

describe('dietSchema', () => {
  it('accepts a valid diet', () => {
    expect(dietSchema.safeParse(ok).success).toBe(true)
  })
  it('validates name, numbers and dates', () => {
    expect(dietSchema.safeParse({ ...ok, food_name: '' }).success).toBe(false)
    expect(dietSchema.safeParse({ ...ok, daily_amount: '0' }).success).toBe(false)
    expect(dietSchema.safeParse({ ...ok, meals_per_day: '1.5' }).success).toBe(false)
    expect(dietSchema.safeParse({ ...ok, started_on: '' }).success).toBe(false)
    expect(dietSchema.safeParse({ ...ok, ended_on: '2026-11-30' }).success).toBe(false)
  })
  it('maps empties to null and numbers to numbers', () => {
    const row = toDietRow(ok)
    expect(row.brand).toBeNull()
    expect(row.ended_on).toBeNull()
    expect(row.daily_amount).toBe(200)
    expect(row.meals_per_day).toBe(2)
  })
})
