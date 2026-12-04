import { afterEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'

afterEach(() => {
  vi.useRealTimers()
  vi.resetModules()
})

// fresh modules each time: the boot state lives at module level
async function load() {
  const later = await import('@/utils/later')
  const { default: AfterPaint } = await import('../layout/AfterPaint.vue')
  const host = { components: { AfterPaint }, template: '<AfterPaint><p>abaixo</p></AfterPaint>' }
  return { later, host }
}

describe('AfterPaint', () => {
  it('na primeira carga, monta o conteúdo só depois de pintar o topo', async () => {
    vi.useFakeTimers()
    const { later, host } = await load()
    const wrapper = mount(host)
    expect(wrapper.find('p').exists()).toBe(false)
    expect(wrapper.find('.after-paint').exists()).toBe(true)

    await vi.runAllTimersAsync()
    await nextTick()
    expect(wrapper.find('p').text()).toBe('abaixo')
    expect(later.isBooting()).toBe(false)
  })

  it('com o site já aberto, monta tudo de uma vez', async () => {
    const { later, host } = await load()
    later.endBoot()
    const wrapper = mount(host)
    expect(wrapper.find('p').text()).toBe('abaixo')
  })
})
