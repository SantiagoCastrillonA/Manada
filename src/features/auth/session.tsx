import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import type { AuthChangeEvent, Session } from '@supabase/supabase-js'
import { queryClient } from '@/app/query-client'
import { clearCache } from '@/lib/offline/persist'
import { supabase } from '@/lib/supabase'

type SessionState = {
  session: Session | null
  loading: boolean
  /** Last auth event; ResetPasswordPage needs PASSWORD_RECOVERY. */
  event: AuthChangeEvent | null
}

const SessionContext = createContext<SessionState>({ session: null, loading: true, event: null })

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<SessionState>({ session: null, loading: true, event: null })

  const userId = useRef<string | undefined>(undefined)

  useEffect(() => {
    // INITIAL_SESSION fires on subscribe, so no separate getSession() call is needed.
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      // Drop cached data on sign out or when another user signs in on this device.
      const id = session?.user.id
      if (event === 'SIGNED_OUT' || (userId.current && id && id !== userId.current)) {
        void clearCache(queryClient)
      }
      userId.current = id
      setState({ session, loading: false, event })
    })
    return () => data.subscription.unsubscribe()
  }, [])

  return <SessionContext.Provider value={state}>{children}</SessionContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useSession() {
  return useContext(SessionContext)
}
