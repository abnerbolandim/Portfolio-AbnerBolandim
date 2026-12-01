import { describe, expect, it } from 'vitest'
import { currentMonth, formatRange, toMonthIndex } from '../date'

describe('date utils', () => {
  it('conta meses em sequência, virando o ano', () => {
    expect(toMonthIndex('2024-01') - toMonthIndex('2023-12')).toBe(1)
  })

  it('formata intervalos em português', () => {
    expect(formatRange('2025-10', '2026-11')).toBe('out 2025 — nov 2026')
    expect(formatRange('2023-02')).toBe('fev 2023')
    expect(formatRange('2023-02', '2023-02')).toBe('fev 2023')
  })

  it('gera o mês atual com zero à esquerda', () => {
    expect(currentMonth(new Date(2026, 2, 15))).toBe('2026-03')
  })
})
