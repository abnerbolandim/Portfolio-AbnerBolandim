import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { enableAutoUnmount, mount } from '@vue/test-utils'
import RunwayScroll from '../layout/RunwayScroll.vue'
import { scrollProgress } from '@/utils/runway'

enableAutoUnmount(afterEach)

// a page 3000px tall seen through a 1000px window: 2000px of scroll
function page(top: number) {
  Object.defineProperty(document.documentElement, 'scrollHeight', {
    configurable: true,
    value: 3000,
  })
  vi.stubGlobal('innerHeight', 1000)
  vi.stubGlobal('scrollY', top)
}

beforeEach(() => {
  vi.stubGlobal('requestAnimationFrame', (run: FrameRequestCallback) => (run(0), 1))
})
afterEach(() => vi.unstubAllGlobals())

describe('scrollProgress', () => {
  it('vai de 0 no topo a 1 no fim, sem passar dos limites', () => {
    expect(scrollProgress(0, 3000, 1000)).toBe(0)
    expect(scrollProgress(1000, 3000, 1000)).toBe(0.5)
    expect(scrollProgress(2500, 3000, 1000)).toBe(1)
    expect(scrollProgress(-40, 3000, 1000)).toBe(0)
  })

  it('numa página que não rola, fica em 0', () => {
    expect(scrollProgress(0, 800, 1000)).toBe(0)
  })
})

describe('RunwayScroll', () => {
  it('acende as luzes conforme a página rola', async () => {
    page(0)
    const wrapper = mount(RunwayScroll)
    await wrapper.vm.$nextTick()
    expect(wrapper.find('.scroll-runway').classes()).toContain('is-on')
    expect(wrapper.findAll('.is-lit')).toHaveLength(0)

    page(1000)
    window.dispatchEvent(new Event('scroll'))
    await wrapper.vm.$nextTick()
    expect(wrapper.findAll('.is-lit')).toHaveLength(9)
    expect((wrapper.find('.scroll-runway').element as HTMLElement).style.getPropertyValue('--p')).toBe(
      '0.5000',
    )
  })

  it('decola no fim da página e volta à pista quando sobe de novo', async () => {
    page(2000)
    const wrapper = mount(RunwayScroll)
    await wrapper.vm.$nextTick()
    expect(wrapper.find('.scroll-runway').attributes('data-flight')).toBe('airborne')
    expect(wrapper.findAll('.is-lit')).toHaveLength(18)

    page(1500)
    window.dispatchEvent(new Event('scroll'))
    await wrapper.vm.$nextTick()
    expect(wrapper.find('.scroll-runway').attributes('data-flight')).toBe('ground')
  })

  it('numa página curta, a pista nem aparece', async () => {
    page(0)
    Object.defineProperty(document.documentElement, 'scrollHeight', {
      configurable: true,
      value: 1200,
    })
    const wrapper = mount(RunwayScroll)
    await wrapper.vm.$nextTick()
    expect(wrapper.find('.scroll-runway').classes()).not.toContain('is-on')
  })
})
