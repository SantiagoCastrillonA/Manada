import { createClient } from '@supabase/supabase-js'
import { getEnv } from '@/lib/env'
import type { Database } from '@/lib/database.types'

const env = getEnv()

export const supabase = createClient<Database>(env.VITE_SUPABASE_URL, env.VITE_SUPABASE_ANON_KEY, {
  auth: { persistSession: true, detectSessionInUrl: true, autoRefreshToken: true },
})
