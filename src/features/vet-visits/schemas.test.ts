import { describe, expect, it } from 'vitest'
import { emptyVetVisit, toVetVisitRow, vetVisitSchema } from './schemas'

const ok = { ...emptyVetVisit(), reason: 'Control', visited_on: '2026-03-01' }

describe('vetVisitSchema', () => {
  it('requires a reason', () => {
    expect(vetVisitSchema.safeParse(emptyVetVisit()).success).toBe(false)
    expect(vetVisitSchema.safeParse(ok).success).toBe(true)
  })
  it('rejects next_visit_on before visited_on', () => {
    expect(vetVisitSchema.safeParse({ ...ok, next_visit_on: '2026-02-01' }).success).toBe(false)
    expect(vetVisitSchema.safeParse({ ...ok, next_visit_on: '2026-04-01' }).success).toBe(true)
  })
  it('maps empty strings to null', () => {
    expect(toVetVisitRow(ok)).toMatchObject({ clinic: null, diagnosis: null, next_visit_on: null })
  })
})
