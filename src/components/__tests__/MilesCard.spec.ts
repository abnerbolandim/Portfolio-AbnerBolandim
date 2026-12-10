import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils'
import { createMemoryHistory, createRouter } from 'vue-router'
import MilesCard from '../layout/MilesCard.vue'
import MilesToast from '../layout/MilesToast.vue'
import { FEATS, arrivals, earn, resetMiles, type Feat } from '@/utils/miles'
import { milesPing } from '@/audio/flapSound'
import { resetShop } from '@/utils/shop'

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

describe('MilesCard free shop', () => {
  it('mostra o saldo, bloqueia o que não dá para pagar e compra o que dá', async () => {
    resetShop()
    for (const feat of ['contact', 'cv', 'xray'] as Feat[]) earn(feat)
    const wrapper = mount(MilesCard, { global: { plugins: [router] } })
    await openCard(wrapper)
    expect(wrapper.find('.shop__balance').text()).toContain('550')

    const buttons = wrapper.findAll('.shop__btn--buy')
    // 400 for the lights, 300 each for the rest: all of them fit in 550
    expect(buttons.every((b) => b.attributes('disabled') === undefined)).toBe(true)
    await buttons[0]!.trigger('click')
    expect(milesPing).toHaveBeenCalled()
    expect(wrapper.find('.shop__balance').text()).toContain('150')

    const lights = wrapper.find('[role="switch"]')
    expect(lights.attributes('aria-checked')).toBe('true')
    expect(wrapper.findAll('.shop__btn--buy')[0]!.attributes('disabled')).toBeDefined()
    expect(wrapper.text()).toContain('Faltam 150')

    await lights.trigger('click')
    expect(lights.attributes('aria-checked')).toBe('false')
    expect(wrapper.text()).toContain('Comprado: Luzes verdes no painel')
    // the price comes off the miles shown, but the tier doesn't drop
    expect(wrapper.find('.miles-sign').text()).toContain('0150')
    expect(wrapper.find('.miles-sign__tier').text()).toBe('Bronze')
    expect(wrapper.text()).toContain('Ganhe mais 450 milhas para Prata')
    resetShop()
  })
})
