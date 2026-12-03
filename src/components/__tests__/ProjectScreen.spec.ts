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
})
