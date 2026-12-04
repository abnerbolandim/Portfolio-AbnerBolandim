import { afterEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import LandingGame from '../projects/LandingGame.vue'

afterEach(() => vi.unstubAllGlobals())

describe('LandingGame', () => {
  it('decola pelo botão e some com o painel enquanto voa', async () => {
    vi.stubGlobal('localStorage', { getItem: () => '640', setItem() {}, removeItem() {} })
    vi.stubGlobal('requestAnimationFrame', () => 1)
    const wrapper = mount(LandingGame, { attachTo: document.body })
    expect(wrapper.find('.game__panel button').text()).toBe('Decolar')

    await wrapper.find('.game__panel button').trigger('click')
    expect(wrapper.find('.game__panel').exists()).toBe(false)

    // while flying, space is the throttle, not a page scroll
    const space = new KeyboardEvent('keydown', { key: ' ', cancelable: true })
    document.dispatchEvent(space)
    expect(space.defaultPrevented).toBe(true)
    wrapper.unmount()
  })
})
