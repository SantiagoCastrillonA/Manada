/// <reference lib="webworker" />
import {
  cleanupOutdatedCaches,
  createHandlerBoundToURL,
  precacheAndRoute,
} from 'workbox-precaching'
import { NavigationRoute, registerRoute } from 'workbox-routing'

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
