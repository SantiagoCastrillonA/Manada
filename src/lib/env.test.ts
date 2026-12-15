import { parseEnv } from './env'

describe('parseEnv', () => {
  it('accepts valid env without VAPID', () => {
    const env = parseEnv({
      VITE_SUPABASE_URL: 'https://x.supabase.co',
      VITE_SUPABASE_ANON_KEY: 'k',
    })
    expect(env.VITE_VAPID_PUBLIC_KEY).toBeUndefined()
  })
  it('throws on missing required vars', () => {
    expect(() => parseEnv({})).toThrow(/Variables de entorno/)
  })
})
