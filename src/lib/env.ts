import { z } from 'zod'

const envSchema = z.object({
  VITE_SUPABASE_URL: z.url(),
  VITE_SUPABASE_ANON_KEY: z.string().min(1),
  // Optional until push notifications are implemented
  VITE_VAPID_PUBLIC_KEY: z.string().optional(),
})

export type Env = z.infer<typeof envSchema>

export function parseEnv(raw: Record<string, unknown>): Env {
  const result = envSchema.safeParse(raw)
  if (!result.success) {
    const details = result.error.issues
      .map((issue) => `${issue.path.join('.')}: ${issue.message}`)
      .join('; ')
    throw new Error(`Variables de entorno inválidas (${details}). Revisa .env.example.`)
  }
  return result.data
}

let cached: Env | undefined

/** Validated env, parsed lazily on first use (so importing never throws in tests). */
export function getEnv(): Env {
  cached ??= parseEnv(import.meta.env)
  return cached
}
