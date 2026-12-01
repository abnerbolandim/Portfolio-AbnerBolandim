import { describe, expect, it } from 'vitest'
import { career } from '../career'
import { toMonthIndex } from '@/utils/date'

describe('career data', () => {
  it('vai do mais antigo ao mais novo, sem buracos grandes', () => {
    const gaps = career
      .slice(1)
      .map((stage, i) => toMonthIndex(stage.from) - toMonthIndex(career[i]!.to))
    expect(gaps.every((gap) => gap >= 0 && gap <= 3)).toBe(true)
  })

  it('tem exatamente uma etapa atual', () => {
    expect(career.filter((s) => s.current)).toHaveLength(1)
  })

  it('termina cada etapa depois de começar', () => {
    expect(career.every((s) => s.to >= s.from)).toBe(true)
  })
})
