import { useMutation, useQuery } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import { translateAuthError } from './errors'
import type { LoginValues, RegisterValues } from './schemas'

// Mutations throw Error(message) with the Spanish text so callers just show error.message.
async function run<T extends { error: unknown }>(request: Promise<T>): Promise<T> {
  let result: T
  try {
    result = await request
  } catch (e) {
    throw new Error(translateAuthError(e), { cause: e })
  }
  if (result.error) throw new Error(translateAuthError(result.error), { cause: result.error })
  return result
}

export function useSignIn() {
  return useMutation({
    mutationFn: ({ email, password }: LoginValues) =>
      run(supabase.auth.signInWithPassword({ email, password })),
  })
}

export function useSignUp() {
  return useMutation({
    mutationFn: ({ email, password, displayName }: RegisterValues) =>
      run(
        supabase.auth.signUp({
          email,
          password,
          options: {
            data: { display_name: displayName },
            emailRedirectTo: `${window.location.origin}/login`,
          },
        }),
      ),
  })
}

export function useSignOut() {
  return useMutation({ mutationFn: () => run(supabase.auth.signOut()) })
}

export function useResetPasswordForEmail() {
  return useMutation({
    mutationFn: (email: string) =>
      run(
        supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/restablecer`,
        }),
      ),
  })
}

export function useUpdatePassword() {
  return useMutation({
    mutationFn: (password: string) => run(supabase.auth.updateUser({ password })),
  })
}

export function useProfile(userId: string | undefined) {
  return useQuery({
    queryKey: ['profile', userId],
    enabled: !!userId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('profiles')
        .select('display_name')
        .eq('id', userId!)
        .single()
      if (error) throw error
      return data
    },
  })
}
