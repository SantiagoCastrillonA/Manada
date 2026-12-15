import { describe, expect, it } from 'vitest'
import { translateHouseholdError } from './errors'
import { householdStrings } from './strings'

const e = householdStrings.errors

describe('translateHouseholdError', () => {
  it('maps accept_invite and last-admin messages', () => {
    expect(translateHouseholdError({ message: 'invite_not_found' })).toBe(e.inviteNotFound)
    expect(translateHouseholdError({ message: 'invite_expired' })).toBe(e.inviteExpired)
    expect(translateHouseholdError({ message: 'invite_revoked' })).toBe(e.inviteRevoked)
    expect(translateHouseholdError({ message: 'invite_exhausted' })).toBe(e.inviteExhausted)
    expect(translateHouseholdError({ message: 'already_member' })).toBe(e.alreadyMember)
    expect(translateHouseholdError({ message: 'last_admin' })).toBe(e.lastAdmin)
  })
  it('maps RLS denial and network failures', () => {
    expect(translateHouseholdError({ code: '42501', message: 'x' })).toBe(e.forbidden)
    expect(translateHouseholdError(new TypeError('Failed to fetch'))).toBe(e.network)
  })
  it('falls back to generic', () => {
    expect(translateHouseholdError({ message: 'boom' })).toBe(e.generic)
    expect(translateHouseholdError(undefined)).toBe(e.generic)
  })
})
