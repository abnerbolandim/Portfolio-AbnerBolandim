import { describe, expect, it } from 'vitest'
import { materialOf } from '../xray'
import { projects } from '@/data/projects'

describe('materialOf', () => {
  it('separa linguagens, frameworks e dados', () => {
    expect(materialOf('TypeScript')).toBe('lang')
    expect(materialOf('C#')).toBe('lang')
    expect(materialOf('React Native')).toBe('frame')
    expect(materialOf('.NET')).toBe('frame')
    expect(materialOf('PostgreSQL')).toBe('infra')
    expect(materialOf('Docker')).toBe('infra')
  })

  it('não confunde JavaScript com Java nem React Native com linguagem', () => {
    expect(materialOf('Java')).toBe('lang')
    expect(materialOf('Vue 3')).toBe('frame')
  })

  it('toda tecnologia dos projetos cai em algum material', () => {
    const all = projects.flatMap((p) => p.technologies)
    for (const tech of all) expect(['lang', 'frame', 'infra']).toContain(materialOf(tech))
  })
})
