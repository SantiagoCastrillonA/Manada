import { describe, expect, it } from 'vitest'
import { emptyVaccination, toVaccinationRow, vaccinationSchema } from './schemas'

const ok = { ...emptyVaccination(), vaccine_name: 'Rabia', applied_on: '2026-03-01' }

describe('vaccinationSchema', () => {
  it('requires a name and a date', () => {
    expect(vaccinationSchema.safeParse(emptyVaccination()).success).toBe(false)
    expect(vaccinationSchema.safeParse(ok).success).toBe(true)
    expect(vaccinationSchema.safeParse({ ...ok, applied_on: '' }).success).toBe(false)
  })
  it('rejects next_due_on before applied_on', () => {
    expect(vaccinationSchema.safeParse({ ...ok, next_due_on: '2026-02-28' }).success).toBe(false)
    expect(vaccinationSchema.safeParse({ ...ok, next_due_on: '2026-03-01' }).success).toBe(true)
  })
  it('maps empty strings to null', () => {
    expect(toVaccinationRow(ok)).toMatchObject({ next_due_on: null, clinic: null, notes: null })
  })
})
