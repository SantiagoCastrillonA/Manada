import { describe, expect, it } from 'vitest'
import { householdSchema, inviteSchema, joinCodeSchema } from './schemas'

describe('household schemas', () => {
  it('household needs a trimmed name and a timezone', () => {
    expect(householdSchema.safeParse({ name: 'Casa', timezone: 'America/Bogota' }).success).toBe(
      true,
    )
    expect(householdSchema.safeParse({ name: '  ', timezone: 'America/Bogota' }).success).toBe(
      false,
    )
    expect(householdSchema.safeParse({ name: 'x'.repeat(81), timezone: 'UTC' }).success).toBe(false)
    expect(householdSchema.safeParse({ name: 'Casa', timezone: '' }).success).toBe(false)
  })
  it('join code is required', () => {
    expect(joinCodeSchema.safeParse({ code: ' ' }).success).toBe(false)
    expect(joinCodeSchema.safeParse({ code: 'ABCD2345' }).success).toBe(true)
  })
  it('invite uses are an integer 1..100 (coerced from the input string)', () => {
    expect(inviteSchema.parse({ role: 'editor', maxUses: '3' }).maxUses).toBe(3)
    expect(inviteSchema.safeParse({ role: 'editor', maxUses: '0' }).success).toBe(false)
    expect(inviteSchema.safeParse({ role: 'editor', maxUses: '1.5' }).success).toBe(false)
    expect(inviteSchema.safeParse({ role: 'owner', maxUses: 1 }).success).toBe(false)
  })
})
