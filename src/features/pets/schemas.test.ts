import { describe, expect, it } from 'vitest'
import { emptyPet, petSchema, toPetRow } from './schemas'

const ok = { ...emptyPet, name: 'Luna' }

describe('petSchema', () => {
  it('requires a name', () => {
    expect(petSchema.safeParse(emptyPet).success).toBe(false)
    expect(petSchema.safeParse(ok).success).toBe(true)
  })
  it('requires species_other only for species other', () => {
    expect(petSchema.safeParse({ ...ok, species: 'other' }).success).toBe(false)
    expect(petSchema.safeParse({ ...ok, species: 'other', species_other: 'Hurón' }).success).toBe(
      true,
    )
  })
  it('rejects future birth dates', () => {
    expect(petSchema.safeParse({ ...ok, birth_date: '2999-01-01' }).success).toBe(false)
    expect(petSchema.safeParse({ ...ok, birth_date: '2020-01-01' }).success).toBe(true)
  })
})

describe('toPetRow', () => {
  it('maps empty strings to null and tri-state to boolean', () => {
    const row = toPetRow({ ...ok, species_other: 'x', sterilized: 'yes' })
    expect(row.species_other).toBeNull() // species is dog
    expect(row.breed).toBeNull()
    expect(row.sterilized).toBe(true)
    expect(toPetRow({ ...ok, sterilized: 'no' }).sterilized).toBe(false)
    expect(toPetRow(ok).sterilized).toBeNull()
  })
  it('drops the estimated flag without a birth date', () => {
    expect(toPetRow({ ...ok, birth_date_is_estimated: true }).birth_date_is_estimated).toBe(false)
  })
})
