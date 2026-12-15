import { createContext, useContext, useState, type ReactNode } from 'react'
import { useSession } from '@/features/auth/session'
import { pickActiveHousehold, readSavedHousehold, saveHousehold } from './active'
import { useHouseholds, type MyHousehold } from './api'

type ActiveHouseholdState = {
  households: MyHousehold[]
  active: MyHousehold | null
  setActive: (id: string) => void
  loading: boolean
}

const ActiveHouseholdContext = createContext<ActiveHouseholdState>({
  households: [],
  active: null,
  setActive: () => {},
  loading: true,
})

export function ActiveHouseholdProvider({ children }: { children: ReactNode }) {
  const { session } = useSession()
  const query = useHouseholds(session?.user.id)
  const [saved, setSaved] = useState(readSavedHousehold)
  const households = query.data ?? []
  const activeId = pickActiveHousehold(
    households.map((h) => h.id),
    saved,
  )

  const value: ActiveHouseholdState = {
    households,
    active: households.find((h) => h.id === activeId) ?? null,
    setActive: (id) => {
      saveHousehold(id)
      setSaved(id)
    },
    loading: !!session && query.isPending,
  }
  return <ActiveHouseholdContext.Provider value={value}>{children}</ActiveHouseholdContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useActiveHousehold() {
  return useContext(ActiveHouseholdContext)
}
