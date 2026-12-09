import { describe, expect, it } from 'vitest'
import { matchJobs, matchProjects } from '../checkin'
import { projects } from '@/data/projects'
import { career } from '@/data/career'

const slugs = (list: { slug: string }[]) => list.map((p) => p.slug)
const titles = (list: { title: string }[]) => list.map((s) => s.title)

describe('checkin', () => {
  it('full stack com C#: o trabalho na AlfaTrailer vem primeiro', () => {
    const picks = matchProjects('fullstack', 'csharp', projects)
    expect(picks[0]!.slug).toBe('alfatrailer-app')
    expect(picks).toHaveLength(3)
    expect(picks.every((p) => p.technologies.some((t) => t === 'C#' || t === '.NET'))).toBe(true)
  })

  it('full stack com React: o trabalho pago vem antes do app próprio', () => {
    expect(slugs(matchProjects('fullstack', 'react', projects))).toEqual([
      'alfatrailer-app',
      'koda-mobile',
    ])
  })

  it('mobile com Flutter: os apps em Flutter primeiro, depois outro app mobile', () => {
    expect(slugs(matchProjects('mobile', 'flutter', projects))).toEqual([
      'quiz-flutter',
      'cares-app',
      'koda-mobile',
    ])
  })

  it('back-end com Node traz o backend da KodaPet', () => {
    expect(slugs(matchProjects('backend', 'node', projects))[0]).toBe('koda-backend')
  })

  it('PHP não tem projeto público, mas tem o estágio na Varixx', () => {
    expect(matchProjects('fullstack', 'php', projects)).toEqual([])
    expect(titles(matchJobs('php', career))).toEqual(['Estágio em Desenvolvimento Full Stack'])
  })

  it('C# aparece nos dois trabalhos de TI, o mais novo primeiro, e nunca nos de fora da área', () => {
    expect(titles(matchJobs('csharp', career))).toEqual([
      'Desenvolvedor Full Stack Júnior',
      'Estágio em Desenvolvimento Full Stack',
    ])
  })
})
