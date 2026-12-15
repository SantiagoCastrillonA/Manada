import { QueryClient } from '@tanstack/react-query'
import { CACHE_MAX_AGE } from '@/lib/offline/persist'

export const queryClient = new QueryClient({
  defaultOptions: {
    // gcTime >= persist maxAge, otherwise queries are garbage collected before they are persisted.
    queries: { staleTime: 30_000, retry: 1, gcTime: CACHE_MAX_AGE },
    // Offline is read-only. 'always' makes mutations run and fail at once with the network error
    // each feature already translates, instead of sitting "paused" and firing silently on reconnect.
    // Chosen over a Supabase fetch wrapper: one line, and it covers every mutation hook.
    mutations: { networkMode: 'always' },
  },
})
