/// <reference lib="webworker" />
import {
  cleanupOutdatedCaches,
  createHandlerBoundToURL,
  precacheAndRoute,
} from 'workbox-precaching'
import { CacheableResponsePlugin } from 'workbox-cacheable-response'
import { ExpirationPlugin } from 'workbox-expiration'
import { NavigationRoute, registerRoute } from 'workbox-routing'
import { CacheFirst } from 'workbox-strategies'
import { stripSignedToken } from './lib/offline/cache-key'
import { buildNotification, parsePushPayload, resolveClickTarget } from './lib/push-payload'

declare const self: ServiceWorkerGlobalScope

// Update strategy: 'prompt' (see vite.config.ts). A new SW installs and waits;
// the app shows "new version available" and posts SKIP_WAITING when the user accepts.
// This avoids swapping code under an open session (matters for offline forms).
// clientsClaim makes the first install control already-open pages immediately.
self.addEventListener('message', (event) => {
  if (event.data?.type === 'SKIP_WAITING') {
    void self.skipWaiting()
  }
})
self.addEventListener('activate', () => {
  void self.clients.claim()
})

precacheAndRoute(self.__WB_MANIFEST)
cleanupOutdatedCaches()

// SPA navigation fallback to the precached index.html
registerRoute(new NavigationRoute(createHandlerBoundToURL('index.html')))

// Pet images (signed Storage URLs): cache-first so they show offline. The key drops `token`
// because every signed URL differs. Opaque responses (status 0) can come from cross-origin <img>.
registerRoute(
  // shortcut: matches by Storage path on any origin (SW has no env); tighten if other hosts use it.
  ({ url }) => /\/storage\/v1\/object\/(sign|authenticated)\//.test(url.pathname),
  new CacheFirst({
    cacheName: 'pet-images',
    plugins: [
      { cacheKeyWillBeUsed: async ({ request }) => stripSignedToken(request.url) },
      new CacheableResponsePlugin({ statuses: [0, 200] }),
      new ExpirationPlugin({ maxEntries: 300, maxAgeSeconds: 30 * 24 * 60 * 60 }),
    ],
  }),
)

// Web Push (payload built by supabase/functions/send-reminders).
self.addEventListener('push', (event) => {
  const { title, options } = buildNotification(parsePushPayload(event.data?.text()))
  event.waitUntil(self.registration.showNotification(title, options))
})

// Actions only open the app with ?action=...: the SW has no Supabase session, the page runs the operation.
self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  const target = resolveClickTarget(event.notification.data, event.action, self.location.origin)
  event.waitUntil(
    (async () => {
      const [client] = await self.clients.matchAll({ type: 'window', includeUncontrolled: true })
      if (!client) {
        await self.clients.openWindow(target)
        return
      }
      await client.focus()
      try {
        await client.navigate(target)
      } catch {
        client.postMessage({ type: 'NAVIGATE', url: target })
      }
    })(),
  )
})
