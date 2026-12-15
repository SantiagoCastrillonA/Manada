import { useCallback, useEffect, useState } from 'react'
import { useSession } from '@/features/auth/session'
import { supabase } from '@/lib/supabase'
import { isIOS, isStandalone, resolvePushStatus } from './platform'
import {
  ensureSubscription,
  forgetSaved,
  getSubscription,
  isPushSupported,
  saveSubscription,
  vapidKey,
} from './subscription'

/** enable() must be called from a click: iOS only allows the permission prompt on a user gesture. */
export function usePushNotifications() {
  const { session } = useSession()
  const userId = session?.user.id
  const supported = isPushSupported()
  const [permission, setPermission] = useState<NotificationPermission>(
    supported ? Notification.permission : 'default',
  )
  const [subscribed, setSubscribed] = useState(false)

  useEffect(() => {
    if (!supported) return
    let cancelled = false
    getSubscription().then((s) => !cancelled && setSubscribed(!!s))
    return () => {
      cancelled = true
    }
  }, [supported])

  const enable = useCallback(async () => {
    const key = vapidKey()
    if (!key || !userId) return false
    const result = await Notification.requestPermission()
    setPermission(result)
    if (result !== 'granted') return false
    await saveSubscription(await ensureSubscription(key), userId)
    setSubscribed(true)
    return true
  }, [userId])

  const disable = useCallback(async () => {
    const sub = await getSubscription()
    if (sub) {
      const { error } = await supabase
        .from('push_subscriptions')
        .delete()
        .eq('endpoint', sub.endpoint)
      if (error) throw error
      await sub.unsubscribe()
    }
    forgetSaved()
    setSubscribed(false)
  }, [])

  const status = resolvePushStatus({
    configured: !!vapidKey(),
    ios: isIOS(navigator),
    standalone: isStandalone(
      navigator as { standalone?: boolean },
      matchMedia('(display-mode: standalone)').matches,
    ),
    supported,
    permission,
    subscribed,
  })
  return { status, enable, disable }
}
