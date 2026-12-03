import { afterEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import NightSwitch from '../layout/NightSwitch.vue'
import { setNight } from '@/utils/night'

afterEach(() => {
  setNight(false)
  vi.unstubAllGlobals()
})

describe('NightSwitch', () => {
  it('apaga e acende as luzes da estação, e lembra a escolha', async () => {
    const store = new Map<string, string>()
    vi.stubGlobal('localStorage', {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => store.set(k, v),
    })
    const wrapper = mount(NightSwitch)
    const button = wrapper.find('button')
    expect(button.attributes('aria-pressed')).toBe('false')

    await button.trigger('click')
    expect(button.attributes('aria-pressed')).toBe('true')
    expect(document.documentElement.hasAttribute('data-night')).toBe(true)
    expect(store.get('night')).toBe('on')

    await button.trigger('click')
    expect(document.documentElement.hasAttribute('data-night')).toBe(false)
    expect(store.get('night')).toBe('off')
  })
})
