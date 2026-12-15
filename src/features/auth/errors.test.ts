import { describe, expect, it } from 'vitest'
import { translateAuthError } from './errors'
import { authStrings } from './strings'

describe('translateAuthError', () => {
  it('maps known codes', () => {
    expect(translateAuthError({ code: 'invalid_credentials' })).toBe(
      authStrings.errors.invalidCredentials,
    )
    expect(translateAuthError({ code: 'email_not_confirmed' })).toBe(
      authStrings.errors.emailNotConfirmed,
    )
    expect(translateAuthError({ code: 'user_already_exists' })).toBe(authStrings.errors.userExists)
    expect(translateAuthError({ code: 'weak_password' })).toBe(authStrings.errors.weakPassword)
  })
  it('maps 429 and network failures', () => {
    expect(translateAuthError({ status: 429 })).toBe(authStrings.errors.rateLimit)
    expect(translateAuthError(new TypeError('Failed to fetch'))).toBe(authStrings.errors.network)
  })
  it('falls back to generic', () => {
    expect(translateAuthError({ code: 'x' })).toBe(authStrings.errors.generic)
    expect(translateAuthError(undefined)).toBe(authStrings.errors.generic)
  })
})
