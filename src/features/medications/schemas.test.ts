import { describe, expect, it } from 'vitest'
import { medSchema, toMedRow, type MedValues } from './schemas'

const ok: MedValues = {
  name: 'Amoxicilina',
  dose_amount: '2.5',
  dose_unit: 'ml',
  route: '',
  schedule_type: 'interval',
  interval_hours: '8',
  starts_at: '2026-12-15T10:00',
  ends_at: '',
  instructions: '',
  prescribed_by: '',
}

describe('medSchema', () => {
  it('accepts a valid interval medication', () => {
    expect(medSchema.safeParse(ok).success).toBe(true)
  })
  it('requires interval_hours > 0 only for interval', () => {
    expect(medSchema.safeParse({ ...ok, interval_hours: '' }).success).toBe(false)
    expect(medSchema.safeParse({ ...ok, interval_hours: '0' }).success).toBe(false)
    expect(medSchema.safeParse({ ...ok, schedule_type: 'once', interval_hours: '' }).success).toBe(
      true,
    )
  })
  it('requires ends_at after starts_at', () => {
    expect(medSchema.safeParse({ ...ok, ends_at: '2026-12-15T10:00' }).success).toBe(false)
    expect(medSchema.safeParse({ ...ok, ends_at: '2026-12-16T10:00' }).success).toBe(true)
  })
  it('rejects bad names and doses', () => {
    expect(medSchema.safeParse({ ...ok, name: ' ' }).success).toBe(false)
    expect(medSchema.safeParse({ ...ok, dose_amount: '-1' }).success).toBe(false)
  })
})

describe('toMedRow', () => {
  it('maps to UTC in the household zone and nulls empties', () => {
    const row = toMedRow(ok, 'America/Bogota')
    expect(row.starts_at).toBe('2026-12-15T15:00:00.000Z')
    expect(row.ends_at).toBeNull()
    expect(row.route).toBeNull()
    expect(row.dose_amount).toBe(2.5)
    expect(toMedRow({ ...ok, schedule_type: 'once' }, 'UTC').interval_hours).toBeNull()
  })
})
