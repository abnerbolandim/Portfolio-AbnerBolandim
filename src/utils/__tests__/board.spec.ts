import { describe, expect, it } from 'vitest'
import { careerRows, projectRows } from '../board'
import { career } from '@/data/career'
import { projects } from '@/data/projects'

describe('careerRows', () => {
  const rows = careerRows(career)

  it('começa pela etapa atual e termina na ETEC', () => {
    expect(rows[0]).toMatchObject({
      destination: 'Desenvolvedor Full Stack Júnior',
      tone: 'now',
      status: 'Atual',
    })
    expect(rows[rows.length - 1]).toMatchObject({ place: 'Americana', status: 'Concluído' })
  })

  it('marca os três trabalhos fora de TI', () => {
    expect(rows.filter((r) => r.tone === 'off').map((r) => r.place)).toEqual([
      'Albergaria-a-Velha',
      'Vagos',
      'Vagos',
    ])
  })

  it('não repete a escola como empresa', () => {
    expect(rows[rows.length - 1]!.detail).toBeUndefined()
    expect(rows[0]!.detail).toBe('AlfaTrailer')
  })
})

describe('projectRows', () => {
  it('leva cada linha para a página do projeto, com plataforma e status', () => {
    const [row] = projectRows(projects.slice(0, 1))
    expect(row).toMatchObject({
      id: projects[0]!.slug,
      to: { name: 'project-detail', params: { slug: projects[0]!.slug } },
    })
    expect(row!.place).not.toBe('')
    expect(['now', 'done', 'planned']).toContain(row!.tone)
  })
})
