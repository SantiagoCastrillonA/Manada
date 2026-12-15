import { capitalize } from './format'

describe('capitalize', () => {
  it('capitalizes and trims', () => {
    expect(capitalize('  luna ')).toBe('Luna')
  })
  it('handles empty strings', () => {
    expect(capitalize('')).toBe('')
  })
})
