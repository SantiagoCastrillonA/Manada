import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import type { AuthChangeEvent, Session } from '@supabase/supabase-js'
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

  useEffect(() => {
    // INITIAL_SESSION fires on subscribe, so no separate getSession() call is needed.
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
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
