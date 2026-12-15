import { describe, expect, it } from 'vitest'
import { isFinished, needsDoseConfirmation } from './dose-guard'
import { formatDateTime, fromInputValue, toInputValue } from './datetime'

const base = {
  scheduleType: 'interval',
  intervalHours: 8,
  lastGivenAt: '2026-12-15T10:00:00Z',
}

describe('needsDoseConfirmation', () => {
  it('asks when under 50% of the interval', () => {
    expect(needsDoseConfirmation({ ...base, now: new Date('2026-12-15T13:00:00Z') })).toBe(true)
  })
  it('does not ask at or past 50%', () => {
    expect(needsDoseConfirmation({ ...base, now: new Date('2026-12-15T14:00:00Z') })).toBe(false)
  })
  it('does not ask without previous dose or for non-interval schedules', () => {
    const now = new Date('2026-12-15T10:30:00Z')
    expect(needsDoseConfirmation({ ...base, lastGivenAt: null, now })).toBe(false)
    expect(needsDoseConfirmation({ ...base, scheduleType: 'as_needed', now })).toBe(false)
  })
})

describe('isFinished', () => {
  const now = new Date('2026-12-15T00:00:00Z')
  it('is finished when inactive or ended', () => {
    expect(isFinished({ active: false, ends_at: null }, now)).toBe(true)
    expect(isFinished({ active: true, ends_at: '2026-12-14T00:00:00Z' }, now)).toBe(true)
    expect(isFinished({ active: true, ends_at: '2026-12-16T00:00:00Z' }, now)).toBe(false)
    expect(isFinished({ active: true, ends_at: null }, now)).toBe(false)
  })
})

describe('household time zone mapping', () => {
  it('reads datetime-local as household wall time and returns UTC', () => {
    expect(fromInputValue('2026-12-15T10:00', 'America/Bogota')).toBe('2026-12-15T15:00:00.000Z')
  })
  it('round-trips and formats in the zone', () => {
    const iso = '2026-12-15T15:00:00.000Z'
    expect(toInputValue(iso, 'America/Bogota')).toBe('2026-12-15T10:00')
    expect(fromInputValue(toInputValue(iso, 'Europe/Madrid'), 'Europe/Madrid')).toBe(iso)
    expect(formatDateTime(iso, 'America/Bogota')).toContain('10:00')
  })
})
