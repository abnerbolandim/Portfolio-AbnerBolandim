import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils'
import { createMemoryHistory, createRouter } from 'vue-router'
import MilesCard from '../layout/MilesCard.vue'
import MilesToast from '../layout/MilesToast.vue'
import { FEATS, arrivals, earn, resetMiles, type Feat } from '@/utils/miles'
import { milesPing } from '@/audio/flapSound'

vi.mock('@/audio/flapSound', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/audio/flapSound')>()),
  milesPing: vi.fn<(upgrade?: boolean) => void>(),
}))

const router = createRouter({
  history: createMemoryHistory(),
  routes: [{ path: '/:any(.*)*', component: { template: '<p />' } }],
})

beforeEach(() => {
  vi.stubGlobal('localStorage', { getItem: () => null, setItem() {}, removeItem() {} })
  resetMiles()
  // jsdom has no modal dialogs
  HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
    this.open = true
  }
})

// the card is only built once the dialog opens
async function openCard(wrapper: VueWrapper) {
  await wrapper.find('.miles-sign').trigger('click')
  await flushPromises()
}
afterEach(() => vi.useRealTimers())

describe('MilesCard', () => {
  it('mostra as milhas no rodapé e o segredo escondido no cartão', async () => {
    const wrapper = mount(MilesCard, { global: { plugins: [router] } })
    expect(wrapper.find('.miles-sign').text()).toContain('0000')

    earn('xray')
    await wrapper.vm.$nextTick()
    expect(wrapper.find('.miles-sign').text()).toContain('0150')
    await openCard(wrapper)
    expect(wrapper.text()).toContain('Um segredo deste painel')
    expect(wrapper.text()).not.toContain('Painel secreto')
    expect(wrapper.find('.vip').exists()).toBe(false)
  })

  it('abre a Sala VIP no nível Ouro', async () => {
    const wrapper = mount(MilesCard, { global: { plugins: [router] } })
    for (const feat of Object.keys(FEATS) as Feat[]) earn(feat)
    await openCard(wrapper)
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

  it('toca um sinal para cada conquista, com uma nota a mais ao subir de categoria', async () => {
    vi.useFakeTimers()
    vi.mocked(milesPing).mockClear()
    // 400 already on the card, then three more: the third one reaches Silver at 1000
    for (const feat of ['departures', 'projects', 'project', 'journey'] as const) earn(feat)
    arrivals.value = []
    const wrapper = mount(MilesToast)
    earn('secret')
    earn('contact')
    earn('night')
    await wrapper.vm.$nextTick()
    expect(milesPing).toHaveBeenLastCalledWith(false)

    vi.advanceTimersByTime((2600 + 220) * 2)
    await wrapper.vm.$nextTick()
    expect(vi.mocked(milesPing).mock.calls).toEqual([[false], [false], [true]])
  })
})
