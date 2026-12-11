import { afterEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import ProjectScreen from '../projects/ProjectScreen.vue'

const props = { image: '/projetos/x.webp', title: 'Projeto X', alt: 'Tela do projeto Projeto X' }

afterEach(() => vi.unstubAllGlobals())

describe('ProjectScreen', () => {
  it('mostra o print com texto alternativo e a legenda no ar', () => {
    const wrapper = mount(ProjectScreen, { props })
    const img = wrapper.find('img')
    expect(img.attributes('src')).toBe('/projetos/x.webp')
    expect(img.attributes('alt')).toBe('Tela do projeto Projeto X')
    expect(wrapper.find('figcaption').text()).toContain('Projeto X')
  })

  it('fica desligada até aparecer na tela, então liga', async () => {
    let fire: (entries: { isIntersecting: boolean }[]) => void = () => {}
    vi.stubGlobal('matchMedia', () => ({ matches: false }))
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        constructor(cb: typeof fire) {
          fire = cb
        }
        observe() {}
        disconnect() {}
      },
    )
    const wrapper = mount(ProjectScreen, { props })
    await wrapper.vm.$nextTick()
    expect(wrapper.find('figure').attributes('data-power')).toBe('off')

    fire([{ isIntersecting: true }])
    await wrapper.vm.$nextTick()
    expect(wrapper.find('figure').attributes('data-power')).toBe('on')
  })

  it('inclina para o mouse com o reflexo no vidro, e volta reto quando ele sai', async () => {
    vi.stubGlobal('requestAnimationFrame', (run: FrameRequestCallback) => (run(0), 1))
    const wrapper = mount(ProjectScreen, { props })
    const tv = wrapper.find('figure')
    tv.element.getBoundingClientRect = () =>
      ({ left: 0, top: 0, width: 800, height: 500 }) as DOMRect

    await tv.trigger('pointermove', { pointerType: 'mouse', clientX: 800, clientY: 0 })
    const style = (tv.element as HTMLElement).style
    expect(tv.classes()).toContain('is-held')
    expect(style.getPropertyValue('--tilt-x')).toBe('4.00deg')
    expect(style.getPropertyValue('--tilt-y')).toBe('4.00deg')
    expect(style.getPropertyValue('--glare-x')).toBe('100.0%')
    expect(style.getPropertyValue('--glare-y')).toBe('0.0%')

    await tv.trigger('pointerleave')
    expect(tv.classes()).not.toContain('is-held')
    expect(style.getPropertyValue('--tilt-x')).toBe('0deg')
  })

  it('no toque, a TV fica parada', async () => {
    const wrapper = mount(ProjectScreen, { props })
    const tv = wrapper.find('figure')
    await tv.trigger('pointermove', { pointerType: 'touch', clientX: 10, clientY: 10 })
    expect(tv.classes()).not.toContain('is-held')
  })
})
