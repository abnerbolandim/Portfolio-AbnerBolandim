import { describe, expect, it } from 'vitest'
import { mount, RouterLinkStub } from '@vue/test-utils'
import TimelineRail from '../home/TimelineRail.vue'
import { projects } from '@/data/projects'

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
    expect(mountRail().find('.rail__readout').text()).toContain('Desenvolvedor Full Stack Júnior')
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

  it('dá um nome legível para cada linha', () => {
    const labels = mountRail()
      .findAll('.rail__line')
      .map((a) => a.attributes('aria-label'))
    expect(labels.every((l) => l && l.length > 10)).toBe(true)
  })
})
