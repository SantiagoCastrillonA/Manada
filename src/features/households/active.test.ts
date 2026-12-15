import { afterEach, describe, expect, it, vi } from 'vitest'
import { pickActiveHousehold, readSavedHousehold, saveHousehold } from './active'

describe('pickActiveHousehold', () => {
  it('uses the saved id when still a member', () => {
    expect(pickActiveHousehold(['a', 'b'], 'b')).toBe('b')
  })
  it('falls back to the first when saved is missing or stale', () => {
    expect(pickActiveHousehold(['a', 'b'], null)).toBe('a')
    expect(pickActiveHousehold(['a', 'b'], 'gone')).toBe('a')
  })
  it('returns null with no households', () => {
    expect(pickActiveHousehold([], 'a')).toBeNull()
  })
})

describe('saved household storage', () => {
  afterEach(() => vi.restoreAllMocks())
  it('round-trips', () => {
    saveHousehold('h1')
    expect(readSavedHousehold()).toBe('h1')
  })
  it('does not throw when storage fails', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('denied')
    })
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('denied')
    })
    expect(readSavedHousehold()).toBeNull()
    expect(() => saveHousehold('x')).not.toThrow()
  })
})
