import { getEnv } from '@/lib/env'
import { supabase } from '@/lib/supabase'
import { urlBase64ToUint8Array } from './platform'

const REGISTERED_KEY = 'manada.push.registered'

export const vapidKey = () => getEnv().VITE_VAPID_PUBLIC_KEY || undefined

export const isPushSupported = () =>
  'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window

export const getSubscription = async () =>
  (await navigator.serviceWorker.ready).pushManager.getSubscription()

/** Gets the existing subscription or creates one (needs permission already granted). */
export async function ensureSubscription(key: string) {
  const reg = await navigator.serviceWorker.ready
  return (
    (await reg.pushManager.getSubscription()) ??
    reg.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(key),
    })
  )
}

/** Saves the subscription for the signed-in user (the RPC reassigns it if another user had it). */
export async function saveSubscription(sub: PushSubscription, userId: string) {
  const { endpoint, keys } = sub.toJSON()
  if (!endpoint || !keys?.p256dh || !keys.auth) throw new Error('invalid_subscription')
  const { error } = await supabase.rpc('register_push_subscription', {
    p_endpoint: endpoint,
    p_p256dh: keys.p256dh,
    p_auth: keys.auth,
    p_user_agent: navigator.userAgent,
  })
  if (error) throw error
  localStorage.setItem(REGISTERED_KEY, `${userId}|${endpoint}`)
}

export const wasSaved = (userId: string, sub: PushSubscription) =>
  localStorage.getItem(REGISTERED_KEY) === `${userId}|${sub.endpoint}`

export const forgetSaved = () => localStorage.removeItem(REGISTERED_KEY)
