import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils'
import { createMemoryHistory, createRouter } from 'vue-router'
import PassportStrip from '../layout/PassportStrip.vue'
import { earned, resetMiles } from '@/utils/miles'
import { resetPassport, stamp, stampedAt } from '@/utils/passport'
import { hintsDone } from '@/utils/hints'

const router = createRouter({
  history: createMemoryHistory(),
  routes: [{ path: '/:any(.*)*', component: { template: '<p />' } }],
})

beforeEach(() => {
  vi.stubGlobal('localStorage', { getItem: () => null, setItem() {}, removeItem() {} })
  resetMiles()
  resetPassport()
  // jsdom has no modal dialogs
  HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
    this.open = true
  }
  HTMLDialogElement.prototype.close ??= function (this: HTMLDialogElement) {
    this.open = false
  }
})
afterEach(() => vi.unstubAllGlobals())

// the pages are only built once the book opens
async function openBook(wrapper: VueWrapper) {
  await wrapper.find('.passport__title').trigger('click')
  await flushPromises()
}

describe('PassportBook', () => {
  it('carimba cada parte com a cidade e a hora, e o resto espera com o caminho', async () => {
    vi.setSystemTime(new Date(2026, 11, 4, 9, 5))
    stamp('departures')
    stamp('journey')
    vi.useRealTimers()
    expect(stampedAt.value.departures).toBe(new Date(2026, 11, 4, 9, 5).getTime())

    const wrapper = mount(PassportStrip, { global: { plugins: [router] } })
    await openBook(wrapper)
    const stamps = wrapper.findAll('.slot.is-inked')
    expect(stamps).toHaveLength(2)
    expect(stamps[0]!.text()).toContain("Santa Bárbara d'Oeste")
    expect(stamps[0]!.text()).toContain('04 dez 2026')
    expect(stamps[0]!.text()).toContain('09:05')
    expect(wrapper.findAll('.slot.is-inked')[1]!.text()).toContain('Albergaria-a-Velha')

    const empty = wrapper.findAll('.slot:not(.is-inked)')
    expect(empty).toHaveLength(3)
    expect(empty.map((s) => s.find('a').attributes('href'))).toContain('/sobre#contato')
    expect(wrapper.find('.seal.is-sealed').exists()).toBe(false)
  })

  it('o título do rodapé abre o passaporte e dá milhas', async () => {
    const wrapper = mount(PassportStrip, { global: { plugins: [router] }, attachTo: document.body })
    await wrapper.find('.passport__title').trigger('click')
    expect(wrapper.find('dialog').element.open).toBe(true)
    expect(earned.value).toContain('visas')
    wrapper.unmount()
  })

  it('com tudo carimbado, ganha o selo de rota completa', async () => {
    for (const stop of ['departures', 'projects', 'project', 'journey', 'contact'] as const)
      stamp(stop)
    const wrapper = mount(PassportStrip, { global: { plugins: [router] } })
    await openBook(wrapper)
    expect(wrapper.find('.seal.is-sealed').text()).toContain('Rota completa')
    const inked = wrapper.findAll('.slot.is-inked')
    expect(inked[inked.length - 1]!.text()).toContain('Sua equipe')
  })

  it('segurar um carimbo e soltar bate de novo e deixa uma marca borrada', async () => {
    stamp('departures')
    hintsDone.value = []
    const wrapper = mount(PassportStrip, { global: { plugins: [router] } })
    await openBook(wrapper)
    const slot = wrapper.find('.slot.is-inked')
    expect(slot.find('.smudge').exists()).toBe(false)
    expect(wrapper.find('.book__hint').exists()).toBe(true)

    await slot.trigger('pointerdown', { pointerId: 1 })
    expect(slot.classes()).toContain('is-loading')
    await slot.trigger('pointerup', { pointerId: 1 })
    expect(slot.classes()).not.toContain('is-loading')
    expect(slot.find('.smudge').exists()).toBe(true)
    // the tip has done its job
    expect(wrapper.find('.book__hint').exists()).toBe(false)
  })

  it('um espaço ainda vazio não vira carimbo', async () => {
    const wrapper = mount(PassportStrip, { global: { plugins: [router] } })
    await openBook(wrapper)
    const empty = wrapper.find('.slot:not(.is-inked)')
    await empty.trigger('pointerdown', { pointerId: 1 })
    await empty.trigger('pointerup', { pointerId: 1 })
    expect(empty.classes()).not.toContain('is-loading')
    expect(wrapper.find('.smudge').exists()).toBe(false)
  })
})
