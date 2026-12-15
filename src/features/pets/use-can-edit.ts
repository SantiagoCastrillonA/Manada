import { useActiveHousehold } from '@/features/households/active-household'

/** UX only: RLS enforces the real permission. admin and editor can edit, viewer cannot. */
export function useCanEdit(): boolean {
  const { active } = useActiveHousehold()
  return active?.role === 'admin' || active?.role === 'editor'
}
