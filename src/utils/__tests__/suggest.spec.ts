import { describe, expect, it } from 'vitest'
import { projects } from '@/data/projects'
import { suggestProjects } from '../suggest'

const slugs = (typed: string) => suggestProjects(typed, projects).map((p) => p.slug)

describe('suggestProjects', () => {
  it('acha o projeto mesmo com erro de digitação', () => {
    expect(slugs('/projetos/spotfy')[0]).toBe('spotify-clone')
  })

  it('acha pelo começo do nome', () => {
    expect(slugs('/projetos/topograf')).toContain('calculadora-topografia')
  })

  it('traz no máximo três sugestões', () => {
    expect(slugs('/projetos/calculadora').length).toBeLessThanOrEqual(3)
    expect(slugs('/projetos/calculadora')).toContain('calculadora-estatistica-csharp')
  })

  it('não inventa sugestão quando nada parece com o endereço', () => {
    expect(slugs('/xqzwv')).toEqual([])
    expect(slugs('/projetos')).toEqual([])
    expect(slugs('/')).toEqual([])
  })
})
