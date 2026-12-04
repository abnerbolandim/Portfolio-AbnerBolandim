import { afterEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import SeatbeltSign from '../projects/SeatbeltSign.vue'
import { earned, resetMiles } from '@/utils/miles'

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

function setup() {
  vi.useFakeTimers()
  vi.stubGlobal('localStorage', { getItem: () => null, setItem() {}, removeItem() {} })
  resetMiles()
  const wrapper = mount(SeatbeltSign, { attachTo: document.body })
  const tick = async (ms: number) => {
    vi.advanceTimersByTime(ms)
    await wrapper.vm.$nextTick()
  }
  return { wrapper, tick, lamp: () => wrapper.find('.belt-sign__lamp') }
}

describe('SeatbeltSign', () => {
  it('a turbulência acende o aviso, chacoalha o painel e o aviso apaga sozinho', async () => {
    const { wrapper, tick } = setup()
    expect(wrapper.classes()).not.toContain('is-lit')

    await tick(5000)
    expect(wrapper.classes()).toContain('is-lit')
    expect(wrapper.emitted('update:bumpy')![0]).toEqual([true])
    await tick(2600)
    expect(wrapper.emitted('update:bumpy')![1]).toEqual([false])

    await tick(3400)
    expect(wrapper.classes()).not.toContain('is-lit')
    wrapper.unmount()
  })

  it('apertar o cinto com o aviso aceso acalma o voo e dá milhas', async () => {
    const { wrapper, tick, lamp } = setup()
    await lamp().trigger('click')
    expect(earned.value).not.toContain('belt')

    await tick(5000)
    await lamp().trigger('click')
    expect(wrapper.text()).toContain('Cinto afivelado')
    expect(earned.value).toContain('belt')

    await tick(60_000)
    expect(wrapper.classes()).not.toContain('is-lit')
    wrapper.unmount()
  })
})
