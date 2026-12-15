import type { PushStatus } from './types'

/** iPadOS 13+ reports itself as a Mac with touch. */
export const isIOS = (nav: { userAgent: string; maxTouchPoints: number }) =>
  /iPhone|iPad|iPod/.test(nav.userAgent) ||
  (/Macintosh/.test(nav.userAgent) && nav.maxTouchPoints > 1)

/** Installed PWA: iOS sets navigator.standalone, the rest use the display-mode media query. */
export const isStandalone = (nav: { standalone?: boolean }, displayModeStandalone: boolean) =>
  nav.standalone === true || displayModeStandalone

/** VAPID public keys are base64url; pushManager.subscribe wants bytes. */
export function urlBase64ToUint8Array(base64Url: string): Uint8Array<ArrayBuffer> {
  const base64 = (base64Url + '='.repeat((4 - (base64Url.length % 4)) % 4))
    .replace(/-/g, '+')
    .replace(/_/g, '/')
  const raw = atob(base64)
  return Uint8Array.from(raw, (c) => c.charCodeAt(0))
}

export function resolvePushStatus(s: {
  configured: boolean
  ios: boolean
  standalone: boolean
  supported: boolean
  permission: NotificationPermission
  subscribed: boolean
}): PushStatus {
  if (!s.configured) return 'not-configured'
  if (s.ios && !s.standalone) return 'ios-needs-install'
  if (!s.supported) return 'unsupported'
  if (s.permission === 'denied') return 'denied'
  return s.permission === 'granted' && s.subscribed ? 'subscribed' : 'prompt'
}
