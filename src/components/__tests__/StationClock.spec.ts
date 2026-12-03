import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import StationClock from '../board/StationClock.vue'

// each test is a new visit
beforeEach(() => sessionStorage.removeItem('arrived'))
afterEach(() => vi.useRealTimers())

describe('StationClock', () => {
  it('mostra a hora de Santa Bárbara e vira no minuto seguinte', async () => {
    vi.useFakeTimers()
    // 13:59:30 in UTC is 10:59:30 in São Paulo
    vi.setSystemTime(new Date('2026-12-02T13:59:30Z'))
    const wrapper = mount(StationClock)

    expect(wrapper.text()).toContain("Santa Bárbara d'Oeste")
    expect(wrapper.find('.sr-only').text()).toBe('10:59')

    await vi.advanceTimersByTimeAsync(31_000)
    expect(wrapper.find('.sr-only').text()).toBe('11:00')
  })

  it('vira para o tempo de visita com um clique, e volta', async () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-12-02T13:00:00Z'))
    const wrapper = mount(StationClock)
    await vi.advanceTimersByTimeAsync(3 * 60_000)

    await wrapper.find('button').trigger('click')
    expect(wrapper.find('button').attributes('aria-pressed')).toBe('true')
    expect(wrapper.find('.sr-only').text()).toMatch(/^\d+ MIN$/)

    await wrapper.find('button').trigger('click')
    expect(wrapper.find('.sr-only').text()).toMatch(/^\d\d:\d\d$/)
  })
})
