import { afterEach, describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { createMemoryHistory, createRouter } from 'vue-router'
import SecurityCam from '../layout/SecurityCam.vue'

const router = createRouter({
  history: createMemoryHistory(),
  routes: [{ path: '/:any(.*)*', component: { template: '<p />' } }],
})

afterEach(() => document.body.replaceChildren())

// a page with two sections; each heading reports where it sits on the screen
function page(tops: number[]) {
  const main = document.createElement('main')
  const headings = ['Partidas', 'Projetos'].map((text, i) => {
    const h2 = document.createElement('h2')
    h2.textContent = text
    h2.getBoundingClientRect = () => ({ top: tops[i]! }) as DOMRect
    main.append(h2)
    return h2
  })
  document.body.append(main)
  return headings
}

describe('SecurityCam', () => {
  it('o monitor mostra o saguão no topo e a seção que subiu ao rolar', async () => {
    const tops = [2000, 3000]
    const headings = page(tops)
    const wrapper = mount(SecurityCam, { global: { plugins: [router] } })
    await wrapper.vm.$nextTick()
    expect(wrapper.find('.crt__label').text()).toBe('Saguão')
    expect(wrapper.find('.crt__top').text()).toContain('CAM 01')

    headings[0]!.getBoundingClientRect = () => ({ top: 100 }) as DOMRect
    window.dispatchEvent(new Event('scroll'))
    await new Promise(requestAnimationFrame)
    await wrapper.vm.$nextTick()
    expect(wrapper.find('.crt__label').text()).toBe('Partidas')
    expect(wrapper.find('.crt__top').text()).toContain('CAM 02')
    // a burst of static marks the change of camera
    expect(wrapper.find('.crt__static').exists()).toBe(true)
    wrapper.unmount()
  })

  it('é só decoração para leitores de tela', () => {
    page([2000, 3000])
    const wrapper = mount(SecurityCam, { global: { plugins: [router] } })
    expect(wrapper.find('.cam').attributes('aria-hidden')).toBe('true')
    wrapper.unmount()
  })
})
