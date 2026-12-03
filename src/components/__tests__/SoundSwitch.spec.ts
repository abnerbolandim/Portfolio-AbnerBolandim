import { afterEach, describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import SoundSwitch from '../layout/SoundSwitch.vue'
import { flapClick, setSound, soundOn } from '@/audio/flapSound'

afterEach(() => setSound(false))

describe('SoundSwitch', () => {
  it('começa desligado', () => {
    expect(soundOn.value).toBe(false)
    expect(mount(SoundSwitch).attributes('aria-pressed')).toBe('false')
  })

  it('liga e desliga o som das palhetas', async () => {
    const wrapper = mount(SoundSwitch)
    await wrapper.trigger('click')
    expect(soundOn.value).toBe(true)
    expect(wrapper.attributes('aria-pressed')).toBe('true')

    await wrapper.trigger('click')
    expect(soundOn.value).toBe(false)
  })

  it('não quebra num navegador sem áudio', () => {
    setSound(true)
    expect(() => flapClick()).not.toThrow()
  })
})
