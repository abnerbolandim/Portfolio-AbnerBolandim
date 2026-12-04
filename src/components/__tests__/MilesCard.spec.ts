import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { createMemoryHistory, createRouter } from 'vue-router'
import MilesCard from '../layout/MilesCard.vue'
import MilesToast from '../layout/MilesToast.vue'
import { earn, resetMiles } from '@/utils/miles'

const router = createRouter({
  history: createMemoryHistory(),
  routes: [{ path: '/:any(.*)*', component: { template: '<p />' } }],
})

beforeEach(() => {
  vi.stubGlobal('localStorage', { getItem: () => null, setItem() {}, removeItem() {} })
  resetMiles()
})
afterEach(() => vi.useRealTimers())

describe('MilesCard', () => {
  it('mostra as milhas no rodapé e o segredo escondido no cartão', async () => {
    const wrapper = mount(MilesCard, { global: { plugins: [router] } })
    expect(wrapper.find('.miles-sign').text()).toContain('0000')

    earn('xray')
    await wrapper.vm.$nextTick()
    expect(wrapper.find('.miles-sign').text()).toContain('0150')
    expect(wrapper.text()).toContain('Um segredo deste painel')
    expect(wrapper.text()).not.toContain('Painel secreto')
    expect(wrapper.find('.vip').exists()).toBe(false)
  })

  it('abre a Sala VIP no nível Ouro', async () => {
    const wrapper = mount(MilesCard, { global: { plugins: [router] } })
    for (const feat of [
      'secret',
      'contact',
      'cv',
      'xray',
      'departures',
      'projects',
      'project',
      'journey',
    ] as const)
      earn(feat)
    await wrapper.vm.$nextTick()
    expect(wrapper.find('.vip').text()).toContain('Sala VIP liberada')
  })
})

describe('MilesToast', () => {
  it('anuncia uma conquista por vez', async () => {
    vi.useFakeTimers()
    const wrapper = mount(MilesToast)
    earn('night')
    earn('sound')
    await wrapper.vm.$nextTick()
    expect(wrapper.text()).toContain('+100')
    expect(wrapper.text()).toContain('Trocar a luz do painel')

    vi.advanceTimersByTime(2600 + 220)
    await wrapper.vm.$nextTick()
    expect(wrapper.text()).toContain('Ligar o som')
  })
})
