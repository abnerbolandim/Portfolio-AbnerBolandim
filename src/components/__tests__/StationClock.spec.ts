import { afterEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import StationClock from '../board/StationClock.vue'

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
})
