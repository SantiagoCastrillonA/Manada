import { householdStrings } from './strings'

const e = householdStrings.errors

/** Maps a PostgREST/RPC error (stable message codes raised in SQL) to a Spanish message. */
export function translateHouseholdError(error: unknown): string {
  const { code, message = '' } = (error ?? {}) as { code?: string; message?: string }
  if (message.includes('invite_not_found')) return e.inviteNotFound
  if (message.includes('invite_expired')) return e.inviteExpired
  if (message.includes('invite_revoked')) return e.inviteRevoked
  if (message.includes('invite_exhausted')) return e.inviteExhausted
  if (message.includes('already_member')) return e.alreadyMember
  if (message.includes('last_admin')) return e.lastAdmin
  if (message.includes('forbidden_role_change') || code === '42501') return e.forbidden
  if (/failed to fetch|network/i.test(message)) return e.network
  return e.generic
}
