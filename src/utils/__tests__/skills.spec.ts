import { describe, expect, it } from 'vitest'
import { bagFor } from '../skills'
import { projects } from '@/data/projects'
import { career } from '@/data/career'
import { certificates } from '@/data/certificates'

const data = { projects, career, certificates }
const slugs = (skill: string) => bagFor(skill, data).projects.map((p) => p.slug)

describe('malas da esteira', () => {
  it('acha os projetos pela tecnologia, contando "Vue 3" como Vue', () => {
    expect(slugs('Vue')).toContain('koda-landing')
    expect(slugs('C#').length).toBeGreaterThan(0)
  })

  it('não confunde React com React Native', () => {
    const react = bagFor('React', data).projects
    expect(react.every((p) => p.technologies.includes('React'))).toBe(true)
  })

  it('traz a trajetória e os certificados que citam a tecnologia', () => {
    const php = bagFor('PHP', data)
    expect(php.stages.map((s) => s.place)).toContain('Varixx, Piracicaba')
    expect(bagFor('.NET', data).certificates.map((c) => c.title)).toContain(
      'Orientação a Objetos em .NET',
    )
    expect(bagFor('Testes', data).certificates.length).toBe(2)
  })

  it('não põe "Redes Sociais" na mala de Redes', () => {
    expect(bagFor('Redes', data).certificates).toHaveLength(0)
  })

  it('não conta trabalho fora da área', () => {
    const all = bagFor('C#', data).stages
    expect(all.every((s) => !s.offTech)).toBe(true)
  })
})
