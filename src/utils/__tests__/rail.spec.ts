import { describe, expect, it } from 'vitest'
import { compactPct, FIRST_YEAR, placeProjects, railEnd, railPct, railSpan } from '../rail'
import { toMonthIndex } from '../date'
import { projects } from '@/data/projects'

describe('rail scale', () => {
  it('vai de 0 a 100% entre 2020 e hoje, nas duas escalas', () => {
    for (const pct of [railPct, compactPct]) {
      expect(pct(FIRST_YEAR * 12)).toBe(0)
      expect(pct(railEnd)).toBeCloseTo(100)
    }
  })

  it('no celular aperta os anos de escola nos primeiros 15%', () => {
    expect(compactPct(toMonthIndex('2022-06'))).toBe(15)
    // a busy year like 2023 gets more room than on the plain scale
    const width = (pct: typeof railPct) =>
      pct(toMonthIndex('2024-01')) - pct(toMonthIndex('2023-01'))
    expect(width(compactPct)).toBeGreaterThan(width(railPct))
  })

  it('mantém a ordem dos meses na escala apertada', () => {
    const months = Array.from({ length: railEnd - FIRST_YEAR * 12 }, (_, i) => FIRST_YEAR * 12 + i)
    const xs = months.map(compactPct)
    expect(xs).toEqual([...xs].sort((a, b) => a - b))
  })

  it('nenhum projeto fica tão alto quanto a linha de hoje', () => {
    expect(Math.max(...placeProjects(projects).map((l) => l.height))).toBeLessThan(100)
  })

  it('corta em hoje uma etapa que termina no futuro', () => {
    const span = railSpan('2026-11', '2029-05')
    expect(span.left + span.width).toBeCloseTo(100)
  })
})
