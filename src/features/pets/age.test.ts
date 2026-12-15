import { describe, expect, it } from 'vitest'
import { petAge } from './age'

const now = new Date(2026, 11, 15)

describe('petAge', () => {
  it('handles under a month, months and years', () => {
    expect(petAge('2026-12-01', now)).toBe('Menos de 1 mes')
    expect(petAge('2026-11-15', now)).toBe('1 mes')
    expect(petAge('2026-06-15', now)).toBe('6 meses')
    expect(petAge('2025-12-15', now)).toBe('1 año')
    expect(petAge('2023-09-15', now)).toBe('3 años y 3 meses')
  })
})
