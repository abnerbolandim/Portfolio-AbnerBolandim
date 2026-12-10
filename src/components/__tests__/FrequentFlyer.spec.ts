import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { mount, type VueWrapper } from '@vue/test-utils'
import { createMemoryHistory, createRouter } from 'vue-router'
import FrequentFlyer from '../layout/FrequentFlyer.vue'
import { projects } from '@/data/projects'
import { FEATS, earn, resetMiles, type Feat } from '@/utils/miles'

const store = new Map<string, string>()
let wrapper: VueWrapper

function setup() {
  const router = createRouter({ history: createMemoryHistory(), routes: [{ path: '/:p(.*)*', component: { template: '<p />' } }] })
  wrapper = mount(FrequentFlyer, { global: { plugins: [router] } })
}

beforeEach(() => {
  store.clear()
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => store.set(k, v),
  })
  vi.useFakeTimers()
  vi.setSystemTime(new Date(2026, 11, 9, 10))
  resetMiles()
})
afterEach(() => {
  wrapper?.unmount()
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('FrequentFlyer', () => {
  it('na primeira visita só anota o dia, sem aviso', async () => {
    setup()
    await vi.advanceTimersByTimeAsync(2000)
    expect(wrapper.find('.frequent').exists()).toBe(false)
    expect(JSON.parse(store.get('frequent')!).last).toBe('2026-12-09')
  })

  it('na volta, depois de um instante, mostra o que é novo e fecha no X', async () => {
    const seen = projects.map((p) => p.slug).filter((s) => s !== 'kanban-js')
    store.set('frequent', JSON.stringify({ last: '2026-12-01', seen }))
    setup()
    expect(wrapper.find('.frequent').exists()).toBe(false)
    await vi.advanceTimersByTimeAsync(1500)
    expect(wrapper.find('.frequent__since').text()).toBe('Última visita: 1 dez')
    expect(wrapper.find('.frequent__list').text()).toBe('Kanban')
    // the visitor's own trip: the return itself already counts as one find
    expect(wrapper.find('.frequent__trip').text()).toContain('Sua viagem: 1 de')
    const tips = wrapper.findAll('.frequent__next a')
    expect(tips.map((a) => a.text())).toEqual(['Contato', 'Abrir um currículo'])
    expect(tips[0]!.attributes('href')).toBe('/sobre#contato')
    await wrapper.find('.frequent__close').trigger('click')
    expect(wrapper.find('.frequent').exists()).toBe(false)
  })
})

describe('FrequentFlyer, viagem completa', () => {
  it('quem achou tudo ganha um parabéns em vez de sugestões', async () => {
    for (const feat of Object.keys(FEATS) as Feat[]) earn(feat)
    store.set('frequent', JSON.stringify({ last: '2026-12-01', seen: projects.map((p) => p.slug) }))
    setup()
    await vi.advanceTimersByTimeAsync(1500)
    expect(wrapper.find('.frequent__trip').text()).toContain('Viagem completa')
  })
})
