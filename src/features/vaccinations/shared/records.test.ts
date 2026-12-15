import { describe, expect, it } from 'vitest'
import { dueState, formatDateOnly, optionalDate, requiredDate, toRecordError } from './records'

describe('dueState', () => {
  it('compares date-only strings without timezone', () => {
    expect(dueState(null, '2026-05-10')).toBe('none')
    expect(dueState('2026-05-09', '2026-05-10')).toBe('overdue')
    expect(dueState('2026-05-10', '2026-05-10')).toBe('upcoming')
    expect(dueState('2026-06-01', '2026-05-10')).toBe('upcoming')
  })
})

describe('dates', () => {
  it('formats without shifting the day', () => {
    expect(formatDateOnly('2026-01-01')).toBe('1 de ene 2026')
  })
  it('validates', () => {
    expect(requiredDate.safeParse('').success).toBe(false)
    expect(requiredDate.safeParse('2026-02-30').success).toBe(false)
    expect(requiredDate.safeParse('2026-02-20').success).toBe(true)
    expect(optionalDate.safeParse('').success).toBe(true)
  })
})

describe('toRecordError', () => {
  it('maps 42501 to forbidden', () => {
    expect(toRecordError({ code: '42501' }).message).toBe('No tienes permiso para hacer esto')
    expect(toRecordError({ message: 'Failed to fetch' }).message).toMatch(/conexión/)
  })
})
