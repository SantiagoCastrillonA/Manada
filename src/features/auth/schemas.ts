import { z } from 'zod'
import { authStrings as t } from './strings'

const email = z
  .string()
  .trim()
  .min(1, t.validation.emailRequired)
  .pipe(z.email(t.validation.emailInvalid))
const password = z.string().min(8, t.validation.passwordMin)

const passwordsMatch = {
  message: t.validation.confirmMismatch,
  path: ['confirmPassword'],
}

export const loginSchema = z.object({
  email,
  password: z.string().min(1, t.validation.passwordRequired),
})

export const registerSchema = z
  .object({
    displayName: z.string().trim().min(1, t.validation.nameRequired),
    email,
    password,
    confirmPassword: z.string(),
  })
  .refine((v) => v.password === v.confirmPassword, passwordsMatch)

export const forgotPasswordSchema = z.object({ email })

export const resetPasswordSchema = z
  .object({ password, confirmPassword: z.string() })
  .refine((v) => v.password === v.confirmPassword, passwordsMatch)

export type LoginValues = z.infer<typeof loginSchema>
export type RegisterValues = z.infer<typeof registerSchema>
export type ForgotPasswordValues = z.infer<typeof forgotPasswordSchema>
export type ResetPasswordValues = z.infer<typeof resetPasswordSchema>
