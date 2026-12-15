import { describe, expect, it } from 'vitest'
import { forgotPasswordSchema, loginSchema, registerSchema, resetPasswordSchema } from './schemas'

const valid = {
  displayName: 'Ana',
  email: 'ana@example.com',
  password: '12345678',
  confirmPassword: '12345678',
}

describe('auth schemas', () => {
  it('accepts a valid registration', () => {
    expect(registerSchema.safeParse(valid).success).toBe(true)
  })
  it('rejects bad email, short password, empty name', () => {
    expect(registerSchema.safeParse({ ...valid, email: 'nope' }).success).toBe(false)
    expect(
      registerSchema.safeParse({ ...valid, password: '1234567', confirmPassword: '1234567' })
        .success,
    ).toBe(false)
    expect(registerSchema.safeParse({ ...valid, displayName: '  ' }).success).toBe(false)
  })
  it('reports mismatched confirmation on confirmPassword', () => {
    const r = registerSchema.safeParse({ ...valid, confirmPassword: 'otra-cosa' })
    expect(r.success).toBe(false)
    expect(r.error?.issues[0].path).toEqual(['confirmPassword'])
  })
  it('login only needs a non-empty password', () => {
    expect(loginSchema.safeParse({ email: 'a@b.co', password: 'x' }).success).toBe(true)
    expect(loginSchema.safeParse({ email: 'a@b.co', password: '' }).success).toBe(false)
  })
  it('forgot and reset validate', () => {
    expect(forgotPasswordSchema.safeParse({ email: 'x' }).success).toBe(false)
    expect(
      resetPasswordSchema.safeParse({ password: '12345678', confirmPassword: '12345679' }).success,
    ).toBe(false)
    expect(
      resetPasswordSchema.safeParse({ password: '12345678', confirmPassword: '12345678' }).success,
    ).toBe(true)
  })
})
