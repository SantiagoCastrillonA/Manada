import { describe, expect, it } from 'vitest'
import {
  describeRecurrence,
  fromRecurrence,
  groupByDay,
  parseRecurrence,
  petLink,
  toRecurrence,
} from './utils'

describe('recurrence', () => {
  it('parses valid and rejects malformed', () => {
    expect(parseRecurrence({ unit: 'hour', every: 8 })).toEqual({ unit: 'hour', every: 8 })
    expect(parseRecurrence(null)).toBeNull()
    expect(parseRecurrence({ unit: 'decade', every: 1 })).toBeNull()
    expect(parseRecurrence({ unit: 'day', every: 0 })).toBeNull()
    expect(parseRecurrence([1])).toBeNull()
  })
  it('describes', () => {
    expect(describeRecurrence({ unit: 'hour', every: 8 })).toBe('Cada 8 h')
    expect(describeRecurrence({ unit: 'day', every: 1 })).toBe('Diario')
    expect(describeRecurrence({ unit: 'week', every: 2 })).toBe('Cada 2 semanas')
    expect(describeRecurrence({ unit: 'year', every: 1 })).toBe('Anual')
  })
  it('round-trips with the form', () => {
    const r = { unit: 'month', every: 3 } as const
    expect(toRecurrence(fromRecurrence(r))).toEqual(r)
    expect(toRecurrence(fromRecurrence(null))).toBeNull()
  })
})

describe('petLink', () => {
  it('maps source to tab', () => {
    expect(petLink('p1', 'vaccination')).toBe('/mascotas/p1/vacunas')
    expect(petLink('p1', 'diet')).toBe('/mascotas/p1/comida')
    expect(petLink('p1', null)).toBe('/mascotas/p1')
  })
})

describe('groupByDay', () => {
  // 2026-12-15 03:00Z = Dec 14 22:00 in Bogota (UTC-5), Dec 15 12:00 in Tokyo.
  const now = new Date('2026-12-15T03:00:00Z')
  it('uses each household zone for the day', () => {
    const groups = groupByDay(
      [
        { at: '2026-12-15T04:00:00Z', tz: 'America/Bogota' }, // Dec 14 23:00 -> Hoy
        { at: '2026-12-15T06:00:00Z', tz: 'America/Bogota' }, // Dec 15 01:00 -> Mañana
        { at: '2026-12-15T06:00:00Z', tz: 'Asia/Tokyo' }, // Dec 15 15:00 -> Hoy (Tokyo)
        { at: '2026-12-17T15:00:00Z', tz: 'America/Bogota' },
      ],
      now,
    )
    expect(groups.map((g) => [g.key, g.label, g.items.length])).toEqual([
      ['2026-12-14', 'Hoy', 1],
      ['2026-12-15', 'Hoy', 1],
      ['2026-12-15', 'Mañana', 1],
      ['2026-12-17', 'Jueves 17 de diciembre', 1],
    ])
  })
})
