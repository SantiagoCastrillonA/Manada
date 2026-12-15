export const DUPLICATE_WINDOW_MIN = 5

export type DoseDecision =
  { type: 'log' } | { type: 'duplicate'; minutes: number; name: string | null }

/** Skip the insert when anyone already logged a dose of this medication in the last 5 minutes. */
export function decideDose(
  last: { given_at: string; name: string | null } | null,
  now: Date,
): DoseDecision {
  if (!last) return { type: 'log' }
  const minutes = Math.floor((now.getTime() - new Date(last.given_at).getTime()) / 60_000)
  return minutes < DUPLICATE_WINDOW_MIN
    ? { type: 'duplicate', minutes: Math.max(0, minutes), name: last.name }
    : { type: 'log' }
}
