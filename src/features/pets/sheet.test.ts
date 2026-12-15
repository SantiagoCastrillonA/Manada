import { formatDateOnly } from '@/features/vaccinations/shared/records'
import { dietSummary, generatedAt, joinParts, medicationFrequency, medicationPeriod } from './sheet'

describe('pet sheet formatters', () => {
  it('joins only present parts', () => {
    expect(joinParts(['a', null, '', 'b', false, 0])).toBe('a · b · 0')
  })

  it('summarises medication frequency', () => {
    expect(medicationFrequency({ schedule_type: 'interval', interval_hours: 8 })).toBe('Cada 8 h')
    expect(medicationFrequency({ schedule_type: 'as_needed', interval_hours: null })).toBe(
      'Solo si hace falta',
    )
    expect(medicationFrequency({ schedule_type: 'once', interval_hours: null })).toBe(
      'Una sola vez',
    )
  })

  it('shows medication period in the household zone', () => {
    // 02:00Z is still the previous day in Bogota (UTC-5).
    expect(
      medicationPeriod({ starts_at: '2026-03-02T02:00:00Z', ends_at: null }, 'America/Bogota'),
    ).toBe('1 mar 2026 – en curso')
    expect(
      medicationPeriod(
        { starts_at: '2026-03-02T12:00:00Z', ends_at: '2026-03-10T12:00:00Z' },
        'America/Bogota',
      ),
    ).toBe('2 mar 2026 – 10 mar 2026')
  })

  it('formats date-only values without zone shift', () => {
    expect(formatDateOnly('2026-01-01')).toBe('1 de ene 2026')
  })

  it('formats the generation time in the household zone', () => {
    expect(generatedAt(new Date('2026-12-15T03:30:00Z'), 'America/Bogota')).toBe(
      '14 de diciembre de 2026, 22:30',
    )
  })

  it('summarises a diet', () => {
    expect(
      dietSummary({
        food_name: 'Pro Plan',
        brand: 'Purina',
        food_type: 'dry',
        daily_amount: 200,
        amount_unit: 'g',
        meals_per_day: 2,
      }),
    ).toBe('Pro Plan · Purina · Seco · 200 g · 2 comidas al día')
  })
})
