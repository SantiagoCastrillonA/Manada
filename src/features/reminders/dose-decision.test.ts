import { describe, expect, it } from 'vitest'
import { decideDose } from './dose-decision'

const now = new Date('2026-12-15T12:00:00Z')

describe('decideDose', () => {
  it('logs when there is no recent dose', () => {
    expect(decideDose(null, now)).toEqual({ type: 'log' })
  })
  it('detects a duplicate under 5 minutes', () => {
    expect(decideDose({ given_at: '2026-12-15T11:57:30Z', name: 'Ana' }, now)).toEqual({
      type: 'duplicate',
      minutes: 2,
      name: 'Ana',
    })
  })
  it('allows at 5 minutes or more', () => {
    expect(decideDose({ given_at: '2026-12-15T11:55:00Z', name: 'Ana' }, now)).toEqual({
      type: 'log',
    })
  })
  it('treats a future timestamp (clock skew) as 0 minutes', () => {
    expect(decideDose({ given_at: '2026-12-15T12:00:20Z', name: null }, now)).toMatchObject({
      type: 'duplicate',
      minutes: 0,
    })
  })
})
