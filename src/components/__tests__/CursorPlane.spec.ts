import { afterEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { nextTick } from 'vue'
import CursorPlane from '../layout/CursorPlane.vue'
import { setPlane } from '@/utils/plane'

// it takes off once the page is mounted, one render later
async function flying() {
  const wrapper = mount(CursorPlane)
  await nextTick()
  return wrapper.find('canvas').exists()
}

// a desktop with a mouse, or a phone, or someone who asked for less motion
function device({ mouse = true, reduce = false } = {}) {
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: query.includes('reduced-motion') ? reduce : mouse,
  }))
  vi.stubGlobal('localStorage', { getItem: () => null, setItem() {} })
}

afterEach(() => {
  vi.unstubAllGlobals()
  setPlane(true)
})

describe('CursorPlane', () => {
  it('voa só onde tem mouse', async () => {
    device()
    expect(await flying()).toBe(true)
    device({ mouse: false })
    expect(await flying()).toBe(false)
  })

  it('fica no chão para quem pediu menos movimento', async () => {
    device({ reduce: true })
    expect(await flying()).toBe(false)
  })

  it('pousa e decola de novo pelo interruptor', async () => {
    device()
    const wrapper = mount(CursorPlane)
    setPlane(false)
    await nextTick()
    expect(wrapper.find('canvas').exists()).toBe(false)
    setPlane(true)
    await nextTick()
    expect(wrapper.find('canvas').exists()).toBe(true)
    // it never takes a click away from the page
    expect(wrapper.find('canvas').attributes('aria-hidden')).toBe('true')
  })
})
