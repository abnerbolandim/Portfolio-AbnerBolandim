import { describe, expect, it } from 'vitest'
import { arrivalRows, careerRows, cloudRow, projectRows, trailRows } from '../board'
import { legs } from '@/data/trail'
import { career } from '@/data/career'
import { certificates } from '@/data/certificates'
import { projects } from '@/data/projects'
import { setLang } from '@/i18n'

describe('careerRows', () => {
  const rows = careerRows(career)

  it('começa pela faculdade em andamento e termina na ETEC', () => {
    expect(rows[0]).toMatchObject({
      destination: 'Análise e Desenvolvimento de Sistemas',
      place: "Santa Bárbara d'Oeste",
      status: 'Cursando',
      tone: 'now',
    })
    expect(rows[rows.length - 1]).toMatchObject({ place: 'Americana', status: 'Concluído' })
  })

  it('leva para o monitor o período e o que foi feito em cada etapa', () => {
    expect(rows[0]!.info?.period).toMatch(/^Desde /)
    expect(rows[rows.length - 1]!.info).toEqual({
      period: 'jan 2020 — dez 2022',
      text: 'Onde comecei, com React, JavaScript e Python.',
    })
  })

  it('não mostra a AlfaTrailer como atual', () => {
    const dev = rows.find((r) => r.destination === 'Desenvolvedor Full Stack Júnior')
    expect(dev).toMatchObject({ detail: 'AlfaTrailer', status: 'Concluído', tone: 'done' })
    expect(rows.filter((r) => r.tone === 'now')).toHaveLength(1)
  })

  it('marca os três trabalhos fora de TI', () => {
    const visible = (place: string) => place.replace(/⁠/g, '')
    expect(rows.filter((r) => r.tone === 'off').map((r) => visible(r.place))).toEqual([
      'Albergaria-a-Velha',
      'Vagos',
      'Vagos',
    ])
  })

  it('não deixa o nome do lugar quebrar no hífen', () => {
    const place = rows.find((r) => r.place.includes('Albergaria'))!.place
    expect(place).toBe('Albergaria-⁠a-⁠Velha')
  })

  it('não repete a escola como empresa', () => {
    expect(rows[0]!.detail).toBeUndefined()
    expect(rows[rows.length - 1]!.detail).toBeUndefined()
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

describe('arrivalRows', () => {
  const rows = arrivalRows(certificates)

  it('mostra os cinco certificados de TI mais recentes, sem os da fábrica', () => {
    expect(rows).toHaveLength(5)
    expect(rows[0]).toMatchObject({
      destination: 'Fundamentos de Cibersegurança',
      place: 'Plataforma NAU',
      detail: 'Segurança',
      status: 'Pousou',
    })
    expect(
      rows.map((r) => r.destination).filter((d) => /sold|máquinas|marketing/i.test(d)),
    ).toEqual([])
  })

  it('mostra os títulos em inglês quando o site está em inglês', () => {
    setLang('en')
    try {
      expect(arrivalRows(certificates)[0]).toMatchObject({
        destination: 'Cybersecurity Fundamentals',
        status: 'Landed',
      })
      expect(certificates.every((cert) => cert.en?.title)).toBe(true)
    } finally {
      setLang('pt')
    }
  })
})

describe('cloudRow', () => {
  it('mostra o Salesforce como próximo destino planejado, sem link e com a explicação', () => {
    const row = cloudRow()
    expect(row).toMatchObject({
      destination: 'Salesforce · admin e dev',
      status: 'Planejado',
      tone: 'planned',
    })
    expect(row.to).toBeUndefined()
    expect(row.info?.text).toContain('Trailhead')
  })
})

describe('trailRows', () => {
  it('marca a primeira etapa como próxima enquanto o estudo não começou', () => {
    setLang('pt')
    const rows = trailRows(legs, { started: false, at: 0 })
    expect(rows).toHaveLength(legs.length)
    expect(rows[0]).toMatchObject({
      time: 'Sem. 1',
      status: 'Próxima',
      tone: 'now',
      place: 'Admin e dev',
    })
    expect(rows[1]).toMatchObject({ time: 'Sem. 2–5', status: 'Planejada', tone: 'planned' })
    expect(rows.every((row) => !row.to && row.info?.text)).toBe(true)
  })

  it('mostra o que já foi feito e a etapa em curso', () => {
    setLang('pt')
    const rows = trailRows(legs, { started: true, at: 2 })
    expect(rows.slice(0, 2).map((row) => row.tone)).toEqual(['done', 'done'])
    expect(rows[2]).toMatchObject({ status: 'Em curso', tone: 'now' })
    expect(rows[3]?.tone).toBe('planned')
  })

  it('traduz as etapas para o inglês', () => {
    setLang('en')
    const rows = trailRows(legs, { started: false, at: 0 })
    expect(rows[0]).toMatchObject({ time: 'Wk 1', destination: 'Getting ready', status: 'Next' })
    setLang('pt')
  })
})
