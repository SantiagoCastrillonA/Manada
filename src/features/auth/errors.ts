import { authStrings } from './strings'

const e = authStrings.errors

/** Maps a Supabase auth error (by code, then status/message) to a Spanish message. */
export function translateAuthError(error: unknown): string {
  const { code, status, message } = (error ?? {}) as {
    code?: string
    status?: number
    message?: string
  }
  switch (code) {
    case 'invalid_credentials':
      return e.invalidCredentials
    case 'email_not_confirmed':
      return e.emailNotConfirmed
    case 'user_already_exists':
    case 'email_exists':
      return e.userExists
    case 'weak_password':
      return e.weakPassword
    case 'same_password':
      return e.samePassword
    case 'over_request_rate_limit':
    case 'over_email_send_rate_limit':
      return e.rateLimit
  }
  if (status === 429) return e.rateLimit
  if (/failed to fetch|network/i.test(message ?? '')) return e.network
  return e.generic
}
