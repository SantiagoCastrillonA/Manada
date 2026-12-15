import { describe, expect, it } from 'vitest'
import { stripSignedToken } from './cache-key'

const base = 'https://x.supabase.co/storage/v1/object/sign/pet-files/a/b.webp'

describe('stripSignedToken', () => {
  it('removes token and keeps other params', () => {
    expect(stripSignedToken(`${base}?token=abc&width=100`)).toBe(`${base}?width=100`)
  })
  it('leaves a url without token intact', () => {
    expect(stripSignedToken(base)).toBe(base)
  })
})
