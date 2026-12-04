import { afterEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import XRayBag from '../projects/XRayBag.vue'

afterEach(() => vi.useRealTimers())

describe('XRayBag', () => {
  it('passa a mala no raio-X e libera depois da varredura', async () => {
    vi.useFakeTimers()
    const wrapper = mount(XRayBag, { props: { technologies: ['TypeScript', 'Vue', 'Docker'] } })
    expect(wrapper.find('.xray').exists()).toBe(false)

    await wrapper.find('button').trigger('click')
    expect(wrapper.find('.xray').attributes('data-state')).toBe('scanning')
    expect(wrapper.find('button').attributes('disabled')).toBeDefined()

    const items = wrapper.findAll('.xray__item')
    expect(items.map((i) => i.classes().find((c) => c.startsWith('is-')))).toEqual([
      'is-lang',
      'is-frame',
      'is-infra',
    ])

    vi.advanceTimersByTime(2000)
    await wrapper.vm.$nextTick()
    expect(wrapper.find('.xray__stamp').exists()).toBe(true)
    expect(wrapper.find('button').text()).toContain('Passar de novo')
  })
})
