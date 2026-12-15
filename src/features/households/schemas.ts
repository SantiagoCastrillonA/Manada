import { z } from 'zod'
import { householdStrings as t } from './strings'

export const householdSchema = z.object({
  name: z.string().trim().min(1, t.validation.nameRequired).max(80, t.validation.nameMax),
  timezone: z.string().min(1, t.validation.timezoneRequired),
})

export const joinCodeSchema = z.object({
  code: z.string().trim().min(1, t.validation.codeRequired),
})

export const inviteSchema = z.object({
  role: z.enum(['admin', 'editor', 'viewer']),
  maxUses: z.coerce
    .number<number>()
    .int(t.validation.maxUses)
    .min(1, t.validation.maxUses)
    .max(100, t.validation.maxUses),
})

export type HouseholdValues = z.infer<typeof householdSchema>
export type JoinCodeValues = z.infer<typeof joinCodeSchema>
export type InviteValues = z.input<typeof inviteSchema>
