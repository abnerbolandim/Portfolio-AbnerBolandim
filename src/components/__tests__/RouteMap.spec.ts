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

  it('passar o mouse só espia a cidade; ao sair, o cartão volta ao normal', async () => {
    const wrapper = mount(RouteMap)
    await wrapper.findAll('.routes__stop')[0]!.trigger('pointerenter', { pointerType: 'mouse' })
    expect(wrapper.find('.routes__card').text()).toContain('Varixx')
    await wrapper.find('.routes__map').trigger('pointerleave')
    expect(wrapper.find('.routes__hint').exists()).toBe(true)
  })

  it('a cidade clicada fica fixa, mesmo com o mouse saindo para rolar o cartão', async () => {
    const wrapper = mount(RouteMap)
    const [br, pt] = wrapper.findAll('.routes__stop')
    await pt!.trigger('pointerenter', { pointerType: 'mouse' })
    await pt!.trigger('click')
    // on the way to the card the mouse crosses the other city, then leaves the map
    await pt!.trigger('pointerleave', { pointerType: 'mouse' })
    await br!.trigger('pointerenter', { pointerType: 'mouse' })
    expect(wrapper.find('.routes__card').text()).toContain('Varixx')
    await br!.trigger('pointerleave', { pointerType: 'mouse' })
    await wrapper.find('.routes__map').trigger('pointerleave')
    const card = wrapper.find('.routes__card').text()
    expect(card).toContain('Região de Aveiro')
    expect(card).not.toContain('Varixx')
    expect(pt!.attributes('aria-pressed')).toBe('true')
  })
})
