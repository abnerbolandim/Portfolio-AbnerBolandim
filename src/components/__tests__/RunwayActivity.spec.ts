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

  it('o mouse só de passagem devolve o dia mais movimentado ao sair', async () => {
    const wrapper = mount(RunwayActivity)
    await wrapper.find('.runway__lamps [data-i="0"]').trigger('pointerover', { pointerType: 'mouse' })
    await wrapper.find('.runway__lamps').trigger('pointerleave', { pointerType: 'mouse' })
    expect(wrapper.find('.runway__readout').text()).toMatch(/^Dia mais movimentado/)
  })

  it('o dia clicado ou tocado fica no letreiro mesmo com o mouse fora', async () => {
    const wrapper = mount(RunwayActivity)
    const lamps = wrapper.find('.runway__lamps')
    const readout = () => wrapper.find('.runway__readout').text()
    await wrapper.find('.runway__lamps [data-i="0"]').trigger('pointerdown', { pointerType: 'mouse' })
    const clicked = readout()
    expect(clicked).not.toMatch(/^Dia mais movimentado/)

    // passing over another lamp previews it, and leaving goes back to the clicked one
    await wrapper.find('.runway__lamps [data-i="3"]').trigger('pointerover', { pointerType: 'mouse' })
    expect(readout()).not.toBe(clicked)
    await lamps.trigger('pointerleave', { pointerType: 'mouse' })
    expect(readout()).toBe(clicked)

    // a finger passing over does not change the day
    await wrapper.find('.runway__lamps [data-i="3"]').trigger('pointerover', { pointerType: 'touch' })
    expect(readout()).toBe(clicked)
  })

  it('anda pelos dias com as setas: lado a lado é uma semana, para baixo é um dia', async () => {
    const wrapper = mount(RunwayActivity)
    const lamps = wrapper.find('.runway__lamps')
    const picked = () => Number(wrapper.find('.is-picked').attributes('data-i'))
    const last = saved.counts.length - 1

    expect(lamps.attributes('tabindex')).toBe('0')
    await lamps.trigger('keydown', { key: 'ArrowLeft' })
    expect(picked()).toBe(last) // the first arrow starts on the newest day
    await lamps.trigger('keydown', { key: 'ArrowLeft' })
    expect(picked()).toBe(last - 7)
    await lamps.trigger('keydown', { key: 'ArrowUp' })
    expect(picked()).toBe(last - 8)
    await lamps.trigger('keydown', { key: 'Home' })
    expect(picked()).toBe(0)
    await lamps.trigger('keydown', { key: 'ArrowLeft' })
    expect(picked()).toBe(0) // the walk stops at the edges
    await lamps.trigger('keydown', { key: 'End' })
    expect(picked()).toBe(last)
  })

  it('Esc e sair do quadro devolvem o dia mais movimentado ao letreiro', async () => {
    const wrapper = mount(RunwayActivity)
    const lamps = wrapper.find('.runway__lamps')
    const readout = () => wrapper.find('.runway__readout').text()
    await lamps.trigger('keydown', { key: 'Home' })
    expect(readout()).not.toMatch(/^Dia mais movimentado/)
    await lamps.trigger('keydown', { key: 'Escape' })
    expect(readout()).toMatch(/^Dia mais movimentado/)
    await lamps.trigger('keydown', { key: 'End' })
    await lamps.trigger('blur')
    expect(readout()).toMatch(/^Dia mais movimentado/)
  })

  it('esmaece a borda do lado onde ainda há semanas escondidas', async () => {
    const wrapper = mount(RunwayActivity)
    const strip = wrapper.find('.runway__strip')
    const box = wrapper.find('.runway__window')
    // a phone-sized window over a strip three times wider
    Object.defineProperty(strip.element, 'clientWidth', { value: 300, configurable: true })
    Object.defineProperty(strip.element, 'scrollWidth', { value: 900, configurable: true })
    const scrollTo = async (x: number) => {
      strip.element.scrollLeft = x
      await strip.trigger('scroll')
      await new Promise(requestAnimationFrame)
    }

    await scrollTo(600)
    expect(box.classes()).toEqual(['runway__window', 'has-left'])
    await scrollTo(300)
    expect(box.classes()).toEqual(['runway__window', 'has-left', 'has-right'])
    await scrollTo(0)
    expect(box.classes()).toEqual(['runway__window', 'has-right'])
    // the 8px kept for the focus frame hides no lamps, so it fades nothing
    await scrollTo(8)
    expect(box.classes()).toEqual(['runway__window', 'has-right'])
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
