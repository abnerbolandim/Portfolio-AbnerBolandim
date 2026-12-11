import { describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import BoardingPass from '../about/BoardingPass.vue'
import { earned, resetMiles } from '@/utils/miles'
import { stopTilt, tilt, tiltAsk } from '@/utils/tilt'
import { hintsDone } from '@/utils/hints'

describe('BoardingPass', () => {
  it('traz todos os canais e os dois currículos', () => {
    const wrapper = mount(BoardingPass)
    const hrefs = wrapper.findAll('a').map((a) => a.attributes('href'))
    expect(hrefs).toContain(
      'mailto:contato.abnerbolandim@gmail.com?subject=Contato%20pelo%20portf%C3%B3lio',
    )
    expect(hrefs).toContain('https://www.linkedin.com/in/abnerbolandim')
    expect(hrefs).toContain('https://github.com/abnerbolandim')
    expect(hrefs).toContain('/cv/abner-bolandim-cv.pdf')
    expect(hrefs).toContain('/cv/abner-bolandim-cv-en.pdf')
  })

  it('leva a empresa escrita no cartão para o assunto do e-mail', async () => {
    const wrapper = mount(BoardingPass)
    await wrapper.find('#pass-company').setValue('Acme')
    expect(wrapper.find('.pass__email').attributes('href')).toBe(
      'mailto:contato.abnerbolandim@gmail.com?subject=Contato%20pelo%20portf%C3%B3lio%20%C2%B7%20Acme',
    )
  })

  it('dá as milhas do currículo também por aqui', async () => {
    vi.stubGlobal('localStorage', { getItem: () => null, setItem() {}, removeItem() {} })
    resetMiles()
    const wrapper = mount(BoardingPass)
    const cv = wrapper.findAll('a').find((a) => a.attributes('href')?.startsWith('/cv/'))!
    cv.element.addEventListener('click', (e) => e.preventDefault())
    await cv.trigger('click')
    expect(earned.value).toContain('cv')
  })

  it('inclina para o mouse com o holograma, e volta reto quando ele sai', async () => {
    vi.stubGlobal('requestAnimationFrame', (run: FrameRequestCallback) => (run(0), 1))
    const wrapper = mount(BoardingPass)
    const wrap = wrapper.find('.pass-wrap')
    wrap.element.getBoundingClientRect = () =>
      ({ left: 0, top: 0, width: 800, height: 400 }) as DOMRect

    // the top right corner leans toward the viewer
    await wrap.trigger('pointermove', { pointerType: 'mouse', clientX: 800, clientY: 0 })
    const style = (wrap.element as HTMLElement).style
    expect(wrap.classes()).toContain('is-held')
    expect(style.getPropertyValue('--tilt-x')).toBe('7.00deg')
    expect(style.getPropertyValue('--tilt-y')).toBe('7.00deg')
    expect(style.getPropertyValue('--holo')).toBe('0.0%')

    await wrap.trigger('pointerleave')
    expect(wrap.classes()).not.toContain('is-held')
    expect(style.getPropertyValue('--tilt-x')).toBe('0deg')
    vi.unstubAllGlobals()
  })

  it('no toque, o cartão fica parado', async () => {
    const wrapper = mount(BoardingPass)
    const wrap = wrapper.find('.pass-wrap')
    await wrap.trigger('pointermove', { pointerType: 'touch', clientX: 10, clientY: 10 })
    expect(wrap.classes()).not.toContain('is-held')
  })

  it('no celular, inclina junto com a mão', async () => {
    hintsDone.value = []
    const wrapper = mount(BoardingPass)
    expect(wrapper.find('.touch-hint').exists()).toBe(false)
    tilt.value = { x: 0.1, y: 0 }
    await wrapper.vm.$nextTick()
    // the phone reports motion, so the tip to tilt it shows
    expect(wrapper.find('.touch-hint').exists()).toBe(true)
    tilt.value = { x: 1, y: 0 }
    await wrapper.vm.$nextTick()
    const wrap = wrapper.find('.pass-wrap')
    expect(wrap.classes()).toContain('is-held')
    expect((wrap.element as HTMLElement).style.getPropertyValue('--tilt-x')).toBe('7.00deg')
    // a real tip of the hand retires it
    expect(wrapper.find('.touch-hint').exists()).toBe(false)
    stopTilt()
  })

  it('no iPhone mostra o botão para permitir a inclinação', async () => {
    tiltAsk.value = true
    const wrapper = mount(BoardingPass)
    expect(wrapper.find('.pass-tilt').exists()).toBe(true)
    tiltAsk.value = false
    await wrapper.vm.$nextTick()
    expect(wrapper.find('.pass-tilt').exists()).toBe(false)
  })
})
