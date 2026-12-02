import { describe, expect, it } from 'vitest'
import { mount, RouterLinkStub } from '@vue/test-utils'
import TimelineRail from '../home/TimelineRail.vue'
import { projects } from '@/data/projects'
import { certificates } from '@/data/certificates'

const mountRail = () =>
  mount(TimelineRail, {
    props: { projects },
    global: { stubs: { RouterLink: RouterLinkStub } },
  })

describe('TimelineRail', () => {
  it('desenha uma linha para cada projeto', () => {
    expect(mountRail().findAll('.rail__lines li')).toHaveLength(projects.length)
  })

  it('mostra a etapa atual quando nada está em foco', () => {
    const readout = mountRail().find('.rail__readout').text()
    expect(readout).toContain('Análise e Desenvolvimento de Sistemas')
    expect(readout).not.toContain('Desenvolvedor Full Stack Júnior')
  })

  it('troca o texto ao passar o mouse numa linha', async () => {
    const wrapper = mountRail()
    const first = wrapper.findAllComponents(RouterLinkStub)[0]!
    await first.trigger('mouseenter')

    const oldest = [...projects].sort((a, b) => a.startedAt.localeCompare(b.startedAt))[0]!
    expect(wrapper.find('.rail__readout').text()).toContain(oldest.title)
    expect(wrapper.classes()).toContain('has-active')

    await first.trigger('mouseleave')
    expect(wrapper.classes()).not.toContain('has-active')
  })

  it('preenche 2024-25 com os trabalhos fora de TI', () => {
    const work = mountRail().findAll('.rail__work li')
    expect(work.map((li) => li.text())).toEqual([
      expect.stringContaining('Controle de Qualidade'),
      expect.stringContaining('Operador de Empilhadeira'),
      expect.stringContaining('Soldador MIG/MAG'),
    ])
  })

  it('marca cada certificado e mostra o texto ao passar o mouse', async () => {
    const wrapper = mountRail()
    const marks = wrapper.findAll('.rail__certs li')
    expect(marks).toHaveLength(certificates.length)

    const cyber = marks.find((m) => m.text().includes('Cibersegurança'))!
    await cyber.trigger('mouseenter')
    expect(wrapper.find('.rail__readout').text()).toContain('Certificado · Plataforma NAU')
  })

  it('junta as duas etapas da Grestel numa marca só', () => {
    const labels = mountRail()
      .findAll('.rail__stages li > span:first-child')
      .map((s) => s.text())
    expect(labels).toEqual(['ETEC', 'Varixx', 'Grestel', 'Solda', 'Full Stack', 'UNINTER'])
  })

  it('só anima a entrada na primeira vez que aparece', () => {
    mountRail()
    expect(mountRail().classes()).not.toContain('is-intro')
  })

  it('dá um nome legível para cada linha', () => {
    const labels = mountRail()
      .findAll('.rail__line')
      .map((a) => a.attributes('aria-label'))
    expect(labels.every((l) => l && l.length > 10)).toBe(true)
  })
})
