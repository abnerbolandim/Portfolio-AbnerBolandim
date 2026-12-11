import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import RouteMap from '../about/RouteMap.vue'
import map from '@/data/routeMap.json'

describe('RouteMap', () => {
  it('desenha uma lâmpada para cada ponto da grade, terra e mar', () => {
    expect(map.land).toHaveLength(map.cols * map.rows)
    const wrapper = mount(RouteMap)
    const count = (sel: string) => (wrapper.find(sel).attributes('d') ?? '').split('M').length - 1
    const land = map.land.split('1').length - 1
    expect(count('.routes__land')).toBe(land)
    expect(count('.routes__sea')).toBe(map.cols * map.rows - land)
  })

  it('o interior de São Paulo fica abaixo e à esquerda de Aveiro', () => {
    const [brX, brY] = map.br as [number, number]
    const [ptX, ptY] = map.pt as [number, number]
    expect(brX).toBeLessThan(ptX)
    expect(brY).toBeGreaterThan(ptY)
  })

  it('marca os anos da ida e da volta pela trajetória', () => {
    const wrapper = mount(RouteMap)
    expect(wrapper.find('.routes__flight--out').text()).toBe('Ida · 2024')
    expect(wrapper.find('.routes__flight--back').text()).toBe('Volta · 2026')
  })

  it('ao escolher uma cidade, conta o que foi feito lá e acende a região', async () => {
    const wrapper = mount(RouteMap)
    expect(wrapper.find('.routes__hint').exists()).toBe(true)
    expect(wrapper.find('.routes__region').attributes('d')).toBe('')

    const [br, pt] = wrapper.findAll('.routes__stop')
    await pt!.trigger('focus')
    expect(pt!.attributes('aria-pressed')).toBe('true')
    const card = wrapper.find('.routes__card').text()
    expect(card).toContain('Região de Aveiro')
    expect(card).toContain('Operador de Empilhadeira')
    expect(card).not.toContain('Varixx')
    expect(wrapper.find('.routes__region').attributes('d')).not.toBe('')

    await br!.trigger('click')
    expect(wrapper.find('.routes__card').text()).toContain('Varixx')
    expect(wrapper.find('.routes__card').text()).not.toContain('Grestel')
  })

  it('a saída do mouse apaga a lanterna e fecha a cidade', async () => {
    const wrapper = mount(RouteMap)
    await wrapper.findAll('.routes__stop')[0]!.trigger('pointerenter')
    await wrapper.find('.routes__map').trigger('pointerleave')
    expect(wrapper.find('.routes__hint').exists()).toBe(true)
  })
})
