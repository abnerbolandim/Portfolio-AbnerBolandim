import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import HeroTakeoff from '../board/HeroTakeoff.vue'
import { LAMPS } from '@/utils/takeoff'

describe('HeroTakeoff', () => {
  it('sem animação, a pista já aparece acesa e o avião parado na cabeceira', async () => {
    const wrapper = mount(HeroTakeoff)
    await wrapper.vm.$nextTick()
    expect(wrapper.findAll('.takeoff__lamp.is-lit')).toHaveLength(LAMPS * 2)
    expect(wrapper.findAll('.takeoff__plane')).toHaveLength(2)
    expect(wrapper.attributes('aria-hidden')).toBe('true')
  })
})
