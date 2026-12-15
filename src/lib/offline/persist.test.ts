import { QueryClient } from '@tanstack/react-query'
import { describe, expect, it, vi } from 'vitest'

const removeClient = vi.fn()
vi.mock('idb-keyval', () => ({ get: vi.fn(), set: vi.fn(), del: vi.fn() }))
vi.mock('@tanstack/query-async-storage-persister', () => ({
  createAsyncStoragePersister: () => ({ removeClient }),
}))

const { clearCache, shouldPersistQuery } = await import('./persist')

const q = (key: string, status: 'success' | 'pending' | 'error') =>
  ({ queryKey: [key, 'x'], state: { status } }) as unknown as Parameters<
    typeof shouldPersistQuery
  >[0]

describe('shouldPersistQuery', () => {
  it('persists only successful queries', () => {
    expect(shouldPersistQuery(q('pets', 'success'))).toBe(true)
    expect(shouldPersistQuery(q('pets', 'pending'))).toBe(false)
    expect(shouldPersistQuery(q('pets', 'error'))).toBe(false)
  })
  it('persists signed URLs so offline reloads can still hit the SW image cache', () => {
    expect(shouldPersistQuery(q('pet-file-url', 'success'))).toBe(true)
  })
})

describe('clearCache', () => {
  it('clears the client and the persisted copy', async () => {
    const client = new QueryClient()
    client.setQueryData(['pets'], [1])
    await clearCache(client)
    expect(client.getQueryData(['pets'])).toBeUndefined()
    expect(removeClient).toHaveBeenCalledOnce()
  })
})
