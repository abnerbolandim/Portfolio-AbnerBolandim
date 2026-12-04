import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import { createMemoryHistory, createRouter } from 'vue-router'
import LostBag from '../layout/LostBag.vue'
import { earned, resetMiles } from '@/utils/miles'

// jsdom lays nothing out, so the page always has one empty patch at 300, 40
vi.mock('@/utils/lostBag', async (original) => ({
  ...(await original<typeof import('@/utils/lostBag')>()),
  emptyAreas: () => [{ top: 300, bottom: 300, left: 40, right: 40 }],
}))

const page = { template: '<p />' }
const router = createRouter({
  history: createMemoryHistory(),
  routes: [
    { path: '/', name: 'home', component: page },
    { path: '/projetos', name: 'projects', component: page },
  ],
})

beforeEach(() => {
  vi.useFakeTimers()
  vi.stubGlobal('localStorage', { getItem: () => null, setItem() {}, removeItem() {} })
  // this visit hid the bag on the projects page
  vi.stubGlobal('sessionStorage', {
    getItem: (k: string) =>
      k === 'lost-bag' ? JSON.stringify({ page: 'projects', seed: [0, 0, 0] }) : null,
    setItem() {},
  })
  document.body.innerHTML = '<header></header><main><div><p></p></div></main><footer></footer>'
  resetMiles()
})
afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

const mountAt = async (path: string) => {
  await router.push(path)
  const wrapper = mount(LostBag, { global: { plugins: [router] } })
  vi.advanceTimersByTime(800)
  await flushPromises()
  return wrapper
}

describe('LostBag', () => {
  it('só aparece na página sorteada, num vão do fundo', async () => {
    expect((await mountAt('/')).find('.lost__bag').exists()).toBe(false)
    const bag = (await mountAt('/projetos')).find('.lost__bag')
    expect(bag.attributes('style')).toContain('top: 300px')
    expect(bag.attributes('style')).toContain('left: 40px')
  })

  it('quem acha ganha milhas e a etiqueta de achados e perdidos', async () => {
    const wrapper = await mountAt('/projetos')
    await wrapper.find('.lost__bag').trigger('click')
    await flushPromises()
    expect(earned.value).toContain('lost')
    expect(wrapper.find('.lost__bag').exists()).toBe(false)
    expect(wrapper.find('.tag').text()).toContain('Achados e perdidos')

    await wrapper.find('.tag__close').trigger('click')
    expect(wrapper.find('.tag').exists()).toBe(false)
    expect(wrapper.find('.lost__bag').exists()).toBe(false)
  })

  it('numa nova visita ela se perde de novo, mas as milhas contam uma vez só', async () => {
    const first = await mountAt('/projetos')
    await first.find('.lost__bag').trigger('click')
    const next = await mountAt('/projetos')
    await next.find('.lost__bag').trigger('click')
    await flushPromises()
    expect(next.find('.tag').exists()).toBe(true)
    expect(earned.value.filter((f) => f === 'lost')).toHaveLength(1)
  })
})
