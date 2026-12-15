/** True when a new dose is under 50% of the interval after the last given one (ask before saving). */
export function needsDoseConfirmation(opts: {
  scheduleType: string
  intervalHours: number | null
  lastGivenAt: string | null
  now: Date
}): boolean {
  const { scheduleType, intervalHours, lastGivenAt, now } = opts
  if (scheduleType !== 'interval' || !intervalHours || !lastGivenAt) return false
  return now.getTime() - new Date(lastGivenAt).getTime() < (intervalHours * 3_600_000) / 2
}

/** Finished = stopped manually or its end date has passed. */
export function isFinished(m: { active: boolean; ends_at: string | null }, now = new Date()) {
  return !m.active || (m.ends_at !== null && new Date(m.ends_at) < now)
}
