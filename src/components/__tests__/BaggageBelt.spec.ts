import { beforeEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { createMemoryHistory, createRouter } from 'vue-router'
import BaggageBelt from '../about/BaggageBelt.vue'
import { earned, resetMiles } from '@/utils/miles'

const router = createRouter({
  history: createMemoryHistory(),
  routes: [{ path: '/:any(.*)*', name: 'project-detail', component: { template: '<p />' } }],
})

beforeEach(() => {
  vi.stubGlobal('localStorage', { getItem: () => null, setItem() {}, removeItem() {} })
  resetMiles()
})

const bag = (wrapper: ReturnType<typeof mount>, name: string) =>
  wrapper.findAll('.bag').find((b) => b.find('.bag__name').text() === name)!

describe('BaggageBelt', () => {
  it('põe cada competência numa mala, com quantos itens ela leva', () => {
    const wrapper = mount(BaggageBelt, { global: { plugins: [router] } })
    expect(wrapper.findAll('.bag').length).toBeGreaterThan(10)
    expect(Number(bag(wrapper, 'C#').find('.bag__count').text())).toBeGreaterThan(0)
  })

  it('abre a mala e mostra projetos, trajetória e certificados reais', async () => {
    const wrapper = mount(BaggageBelt, { global: { plugins: [router] } })
    await bag(wrapper, 'PHP').trigger('click')
    const contents = wrapper.find('.contents')
    expect(contents.text()).toContain('Na trajetória')
    expect(contents.text()).toContain('Varixx')
    expect(bag(wrapper, 'PHP').attributes('aria-expanded')).toBe('true')
    expect(earned.value).toContain('bag')

    await bag(wrapper, 'PHP').trigger('click')
    expect(wrapper.find('.contents').exists()).toBe(false)
  })

  it('diz com honestidade quando a mala está vazia', async () => {
    const wrapper = mount(BaggageBelt, { global: { plugins: [router] } })
    await bag(wrapper, 'Hardware').trigger('click')
    expect(wrapper.find('.contents').text()).toContain('Nenhum projeto ou certificado')
  })
})
