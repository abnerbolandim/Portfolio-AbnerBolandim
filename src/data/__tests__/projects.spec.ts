import { describe, expect, it } from 'vitest'
import { projects } from '../projects'

const month = /^\d{4}-(0[1-9]|1[0-2])$/

describe('projects data', () => {
  it('tem slugs únicos', () => {
    const slugs = projects.map((p) => p.slug)
    expect(new Set(slugs).size).toBe(slugs.length)
  })

  it('usa datas no formato YYYY-MM, com fim depois do início', () => {
    for (const p of projects) {
      const end = p.endedAt ?? p.startedAt
      expect(p.startedAt).toMatch(month)
      expect(end).toMatch(month)
      expect(end >= p.startedAt).toBe(true)
    }
  })

  it('está ordenado do mais novo para o mais antigo', () => {
    const dates = projects.map((p) => p.startedAt)
    expect(dates).toEqual([...dates].sort().reverse())
  })

  it('mantém a participação entre 0 e 100', () => {
    const shares = projects.map((p) => p.contribution ?? 100)
    expect(shares.every((n) => n >= 0 && n <= 100)).toBe(true)
  })

  it('não lista repositório público em projeto privado', () => {
    for (const p of projects.filter((p) => p.privateRepo)) {
      expect(p.repositoryUrl).toBeUndefined()
    }
  })
})
