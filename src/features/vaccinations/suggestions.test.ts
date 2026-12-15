import { describe, expect, it } from 'vitest'
import { vaccineSuggestions } from './suggestions'

describe('vaccineSuggestions', () => {
  it('returns per-species lists', () => {
    expect(vaccineSuggestions('dog')).toContain('Parvovirus')
    expect(vaccineSuggestions('cat')).toContain('Triple felina')
    expect(vaccineSuggestions('rabbit')).toContain('Mixomatosis')
    expect(vaccineSuggestions('bird')).toContain('Newcastle')
  })
  it('is empty for other species', () => {
    expect(vaccineSuggestions('fish')).toEqual([])
    expect(vaccineSuggestions('other')).toEqual([])
  })
})
