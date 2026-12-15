import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ensureSubscription,
  isPushSupported,
  saveSubscription,
  vapidKey,
  wasSaved,
} from './subscription'

/**
 * Mounted once in the authenticated layout.
 * - Renewal: with permission granted, re-registers when the browser subscription changed
 *   or another user signed in on this device.
 * - Notification clicks the SW could not navigate itself arrive as NAVIGATE messages.
 */
export function usePushLifecycle(userId: string | undefined) {
  const navigate = useNavigate()

  useEffect(() => {
    const key = vapidKey()
    if (!userId || !key || !isPushSupported() || Notification.permission !== 'granted') return
    ensureSubscription(key)
      .then((sub) => (wasSaved(userId, sub) ? undefined : saveSubscription(sub, userId)))
      .catch((e) => console.warn('push renewal failed', e))
  }, [userId])

  useEffect(() => {
    if (!('serviceWorker' in navigator)) return
    const onMessage = (e: MessageEvent) => {
      if (e.data?.type === 'NAVIGATE' && typeof e.data.url === 'string') void navigate(e.data.url)
    }
    navigator.serviceWorker.addEventListener('message', onMessage)
    return () => navigator.serviceWorker.removeEventListener('message', onMessage)
  }, [navigate])
}
