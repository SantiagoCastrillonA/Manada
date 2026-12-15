import type { Query, QueryClient } from '@tanstack/react-query'
import { createAsyncStoragePersister } from '@tanstack/query-async-storage-persister'
import { del, get, set } from 'idb-keyval'

/** Bump when the shape of cached data changes: the persisted cache is then discarded. */
export const CACHE_SCHEMA_VERSION = '1'
export const CACHE_MAX_AGE = 7 * 24 * 60 * 60 * 1000
const CACHE_KEY = 'manada-query-cache'

/**
 * Only successful queries. Signed URLs ARE persisted on purpose: they expire in 1h, but the SW image
 * cache keys on the URL without `token`, so after an offline reload the stale URL still hits the cache.
 */
export function shouldPersistQuery(query: Pick<Query, 'queryKey' | 'state'>) {
  return query.state.status === 'success'
}

export const persister = createAsyncStoragePersister({
  key: CACHE_KEY,
  storage: { getItem: (k) => get(k), setItem: (k, v) => set(k, v), removeItem: (k) => del(k) },
})

/** Privacy: another user of the same device must not see the previous user's data. */
export async function clearCache(client: QueryClient) {
  client.clear()
  await persister.removeClient()
}
