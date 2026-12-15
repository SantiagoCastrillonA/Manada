import { PersistQueryClientProvider } from '@tanstack/react-query-persist-client'
import { RouterProvider } from 'react-router-dom'
import { Toaster } from '@/components/ui/sonner'
import { queryClient } from '@/app/query-client'
import { router } from '@/app/router'
import {
  CACHE_MAX_AGE,
  CACHE_SCHEMA_VERSION,
  persister,
  shouldPersistQuery,
} from '@/lib/offline/persist'

export function App() {
  return (
    <PersistQueryClientProvider
      client={queryClient}
      persistOptions={{
        persister,
        maxAge: CACHE_MAX_AGE,
        buster: CACHE_SCHEMA_VERSION,
        dehydrateOptions: { shouldDehydrateQuery: shouldPersistQuery },
      }}
    >
      <RouterProvider router={router} />
      <Toaster />
    </PersistQueryClientProvider>
  )
}
