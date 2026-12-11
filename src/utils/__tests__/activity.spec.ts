import { describe, expect, it } from 'vitest'
import {
  activeDays,
  activityDays,
  busiest,
  busiestWeek,
  longestStreak,
  monthStarts,
  monthTotals,
  toWeeks,
  totalOf,
  type Activity,
} from '../activity'

const sample: Activity = {
  user: 'abnerbolandim',
  updated: '2026-05-08',
  from: '2026-04-29',
  counts: [0, 1, 2, 3, 4, 8, 0, 12, 1, 0],
}

describe('activity', () => {
  const days = activityDays(sample)

  it('dá uma data a cada contagem, dia após dia', () => {
    expect(days[0]!.date).toBe('2026-04-29')
    expect(days[2]!.date).toBe('2026-05-01')
    expect(days[9]!.date).toBe('2026-05-08')
  })

  it('apaga os dias sem contribuição e usa os quatro tons nos outros', () => {
    expect(days.filter((d) => d.count === 0).every((d) => d.level === 0)).toBe(true)
    expect(days.find((d) => d.count === 1)!.level).toBe(1)
    expect(days.find((d) => d.count === 12)!.level).toBe(4)
    expect(new Set(days.map((d) => d.level))).toEqual(new Set([0, 1, 2, 3, 4]))
  })

  it('monta semanas de domingo a sábado, com a primeira completada no início', () => {
    const weeks = toWeeks(days)
    expect(weeks[0]!.slice(0, 3)).toEqual([null, null, null])
    expect(weeks[0]![3]!.date).toBe('2026-04-29')
    expect(weeks[1]![0]!.date).toBe('2026-05-03')
    expect(weeks.every((w, i) => i === weeks.length - 1 || w.length === 7)).toBe(true)
  })

  it('marca onde cada mês começa, sem espremer um mês que mal aparece', () => {
    expect(monthStarts(toWeeks(days))).toEqual([{ column: 1, month: 4 }])
  })

  it('soma o total, cada mês e acha o dia mais movimentado', () => {
    expect(totalOf(days)).toBe(31)
    expect(monthTotals(days)).toEqual([
      { month: '2026-04', total: 1 },
      { month: '2026-05', total: 30 },
    ])
    expect(busiest(days)!.date).toBe('2026-05-06')
  })

  it('conta os dias com atividade e a maior sequência seguida', () => {
    expect(activeDays(days)).toBe(7)
    expect(longestStreak(days)).toBe(5)
  })

  it('acha a semana mais movimentada e o domingo em que ela começa', () => {
    expect(busiestWeek(toWeeks(days))).toEqual({ start: '2026-05-03', total: 25 })
  })
})
