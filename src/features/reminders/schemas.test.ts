import { describe, expect, it } from 'vitest'
import { makeReminderSchema, toReminderRow } from './schemas'

const tz = 'America/Bogota' // UTC-5
const now = () => new Date('2026-12-15T12:00:00Z') // 07:00 local
const schema = makeReminderSchema(tz, now)
const base = {
  pet_id: 'p1',
  title: 'Cepillar',
  body: '',
  at: '2026-12-16T08:00',
  repeat: 'none' as const,
  every: '1',
  unit: 'day' as const,
  ends_on: '',
}

describe('reminderSchema', () => {
  it('accepts a valid one-off and converts to UTC', () => {
    const v = schema.parse(base)
    expect(toReminderRow(v, tz)).toEqual({
      pet_id: 'p1',
      title: 'Cepillar',
      body: null,
      next_at: '2026-12-16T13:00:00.000Z',
      recurrence: null,
      ends_at: null,
    })
  })
  it('rejects the past', () => {
    const r = schema.safeParse({ ...base, at: '2026-12-15T06:00' })
    expect(r.success).toBe(false)
  })
  it('builds recurrence and end of day', () => {
    const v = schema.parse({
      ...base,
      repeat: 'every',
      every: '8',
      unit: 'hour',
      ends_on: '2026-12-20',
    })
    expect(toReminderRow(v, tz)).toMatchObject({
      recurrence: { unit: 'hour', every: 8 },
      ends_at: '2026-12-21T04:59:00.000Z',
    })
  })
  it('validates every and ends_on only when repeating', () => {
    expect(schema.safeParse({ ...base, every: '0' }).success).toBe(true)
    expect(schema.safeParse({ ...base, repeat: 'every', every: '0' }).success).toBe(false)
    expect(schema.safeParse({ ...base, repeat: 'every', ends_on: '2026-12-15' }).success).toBe(
      false,
    )
  })
  it('requires title and pet', () => {
    expect(schema.safeParse({ ...base, title: '  ' }).success).toBe(false)
    expect(schema.safeParse({ ...base, pet_id: '' }).success).toBe(false)
  })
})
