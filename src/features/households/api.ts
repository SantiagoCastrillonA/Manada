import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import type { Database } from '@/lib/database.types'
import { translateHouseholdError } from './errors'
import type { HouseholdValues } from './schemas'

export type HouseholdRole = Database['public']['Enums']['household_role']

export type MyHousehold = {
  id: string
  name: string
  timezone: string
  role: HouseholdRole
  notificationsEnabled: boolean
}

// Mutations throw Error(message) with the Spanish text so callers just show error.message.
function unwrap<T>({ data, error }: { data: T; error: unknown }): T {
  if (error) throw new Error(translateHouseholdError(error), { cause: error })
  return data
}

export function useHouseholds(userId: string | undefined) {
  return useQuery({
    queryKey: ['households', userId],
    enabled: !!userId,
    queryFn: async (): Promise<MyHousehold[]> => {
      const { data, error } = await supabase
        .from('household_members')
        .select('role, notifications_enabled, households(id, name, timezone)')
        .eq('user_id', userId!)
      if (error) throw error
      return data
        .filter((m) => m.households)
        .map((m) => ({
          ...m.households!,
          role: m.role,
          notificationsEnabled: m.notifications_enabled,
        }))
        .sort((a, b) => a.name.localeCompare(b.name))
    },
  })
}

export function useCreateHousehold() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (values: HouseholdValues) =>
      unwrap(await supabase.from('households').insert(values).select('id').single())!.id,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['households'] }),
  })
}

export function useUpdateHousehold(householdId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (values: HouseholdValues) =>
      unwrap(await supabase.from('households').update(values).eq('id', householdId)),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['households'] }),
  })
}

export function useAcceptInvite() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (code: string) =>
      unwrap(await supabase.rpc('accept_invite', { p_code: code }))!,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['households'] }),
  })
}

export function useMembers(householdId: string) {
  return useQuery({
    queryKey: ['members', householdId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('household_members')
        .select('user_id, role, profiles(display_name)')
        .eq('household_id', householdId)
        .order('joined_at')
      if (error) throw error
      return data
    },
  })
}

export function useUpdateMember(householdId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({
      userId,
      ...changes
    }: {
      userId: string
      role?: HouseholdRole
      notifications_enabled?: boolean
    }) =>
      unwrap(
        await supabase
          .from('household_members')
          .update(changes)
          .eq('household_id', householdId)
          .eq('user_id', userId),
      ),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['members', householdId] })
      qc.invalidateQueries({ queryKey: ['households'] })
    },
  })
}

/** Expel a member (admin) or leave the household (own user id). */
export function useRemoveMember(householdId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (userId: string) =>
      unwrap(
        await supabase
          .from('household_members')
          .delete()
          .eq('household_id', householdId)
          .eq('user_id', userId),
      ),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['members', householdId] })
      qc.invalidateQueries({ queryKey: ['households'] })
    },
  })
}

export function useInvites(householdId: string) {
  return useQuery({
    queryKey: ['invites', householdId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('household_invites')
        .select('id, code, role, uses, max_uses, expires_at')
        .eq('household_id', householdId)
        .is('revoked_at', null)
        .gt('expires_at', new Date().toISOString())
        .order('created_at', { ascending: false })
      if (error) throw error
      return data.filter((i) => i.uses < i.max_uses)
    },
  })
}

export function useCreateInvite(householdId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ role, maxUses }: { role: HouseholdRole; maxUses: number }) =>
      unwrap(
        await supabase
          .from('household_invites')
          .insert({ household_id: householdId, role, max_uses: maxUses }),
      ),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['invites', householdId] }),
  })
}

export function useRevokeInvite(householdId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (id: string) =>
      unwrap(
        await supabase
          .from('household_invites')
          .update({ revoked_at: new Date().toISOString() })
          .eq('id', id),
      ),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['invites', householdId] }),
  })
}
