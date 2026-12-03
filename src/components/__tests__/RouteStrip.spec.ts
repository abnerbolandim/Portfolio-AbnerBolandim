import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import RouteStrip from '../about/RouteStrip.vue'

describe('RouteStrip', () => {
  it('mostra as três paradas da viagem, em ordem', () => {
    const wrapper = mount(RouteStrip)
    expect(wrapper.find('.sr-only').text()).toBe('Brasil 2020, Portugal 2024, Brasil 2026')
    expect(wrapper.findAll('.route__stop')).toHaveLength(3)
  })

  it('no topo da página o avião está na primeira parada', () => {
    const wrapper = mount(RouteStrip)
    const stops = wrapper.findAll('.route__stop')
    expect(stops[0]!.classes()).toContain('is-passed')
    expect(stops[1]!.classes()).not.toContain('is-passed')
    expect(stops[2]!.classes()).not.toContain('is-passed')
  })
})
