import { afterEach, describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import RunwayActivity from '../board/RunwayActivity.vue'
import saved from '@/data/githubActivity.json'
import { setLang } from '@/i18n'

afterEach(() => setLang('pt'))

describe('RunwayActivity', () => {
  it('acende uma lâmpada para cada dia salvo', () => {
    const lamps = mount(RunwayActivity).findAll('.runway__lamps [data-i]')
    expect(lamps).toHaveLength(saved.counts.length)
  })

  it('mostra os quatro números do ano em letreiros', () => {
    const facts = mount(RunwayActivity).findAll('.runway__facts dt').map((d) => d.text())
    expect(facts).toEqual([
      'Repositórios públicos',
      'Dias com atividade',
      'Maior sequência',
      'Semana mais movimentada',
    ])
  })

  it('mostra o dia mais movimentado e troca pelo dia apontado', async () => {
    const wrapper = mount(RunwayActivity)
    const readout = wrapper.find('.runway__readout')
    expect(readout.text()).toMatch(/^Dia mais movimentado: /)

    const first = wrapper.find('.runway__lamps [data-i="0"]')
    await first.trigger('pointerover')
    expect(readout.text()).not.toMatch(/^Dia mais movimentado/)
    expect(first.classes()).toContain('is-picked')
  })

  it('o toque mantém o dia no letreiro; só o mouse o devolve', async () => {
    const wrapper = mount(RunwayActivity)
    const lamps = wrapper.find('.runway__lamps')
    await wrapper.find('.runway__lamps [data-i="0"]').trigger('pointerdown')
    await lamps.trigger('pointerleave', { pointerType: 'touch' })
    expect(wrapper.find('.runway__readout').text()).not.toMatch(/^Dia mais movimentado/)
    await lamps.trigger('pointerleave', { pointerType: 'mouse' })
    expect(wrapper.find('.runway__readout').text()).toMatch(/^Dia mais movimentado/)
  })

  it('dá os totais por mês para quem usa leitor de tela, nos dois idiomas', async () => {
    const wrapper = mount(RunwayActivity)
    expect(wrapper.findAll('ul.sr-only li').length).toBeGreaterThanOrEqual(12)
    expect(wrapper.find('ul.sr-only li').text()).toMatch(/contribuiç/)
    setLang('en')
    await wrapper.vm.$nextTick()
    expect(wrapper.find('ul.sr-only li').text()).toMatch(/contribution/)
  })
})
