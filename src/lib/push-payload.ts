// Pure helpers shared by the service worker and the tests (no worker or DOM APIs).

export type PushPayload = {
  title: string
  body: string
  url: string
  reminder_id: string | null
  kind: string | null
}

export type NotificationData = { url: string; reminder_id: string | null; kind: string | null }

const FALLBACK: PushPayload = { title: 'Manada', body: '', url: '/', reminder_id: null, kind: null }
const ICON = '/icons/icon-192.png'

const str = (v: unknown) => (typeof v === 'string' && v !== '' ? v : null)

/** Never throws: invalid JSON or wrong shapes fall back to a generic "Manada" notification. */
export function parsePushPayload(raw: string | null | undefined): PushPayload {
  try {
    const p = JSON.parse(raw ?? '') as Record<string, unknown> | null
    if (!p || typeof p !== 'object') return FALLBACK
    return {
      title: str(p.title) ?? FALLBACK.title,
      body: str(p.body) ?? '',
      url: str(p.url) ?? '/',
      reminder_id: str(p.reminder_id),
      kind: str(p.kind),
    }
  } catch {
    return FALLBACK
  }
}

export function buildNotification(payload: PushPayload) {
  const data: NotificationData = {
    url: payload.url,
    reminder_id: payload.reminder_id,
    kind: payload.kind,
  }
  return {
    title: payload.title,
    options: {
      body: payload.body,
      icon: ICON,
      badge: ICON,
      // Same tag replaces an earlier notification of the same reminder.
      ...(payload.reminder_id && { tag: payload.reminder_id }),
      data,
      ...(payload.kind === 'medication' && {
        actions: [
          { action: 'given', title: 'Ya se la di' },
          { action: 'snooze', title: 'Posponer 15 min' },
        ],
      }),
    },
  }
}

/**
 * Where a notification click should go: a same-origin relative path (plus ?action=given|snooze).
 * Anything else (external or malformed url, unknown data) opens the app root.
 */
export function resolveClickTarget(data: unknown, action: string, origin: string): string {
  const url = str((data as { url?: unknown } | null)?.url)
  // Relative paths only; "//host" and "/\host" would be read as another origin.
  if (!url || !/^\/(?![/\\])/.test(url)) return '/'
  const target = new URL(url, origin)
  if (target.origin !== origin) return '/'
  if (action === 'given' || action === 'snooze') target.searchParams.set('action', action)
  return target.pathname + target.search + target.hash
}
