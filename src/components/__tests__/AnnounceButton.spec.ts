import { afterEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { createMemoryHistory, createRouter } from 'vue-router'
import AnnounceButton from '../board/AnnounceButton.vue'
import { earned, resetMiles } from '@/utils/miles'
import { equipped } from '@/utils/shop'

class Utterance {
  lang = ''
  rate = 1
  pitch = 1
  volume = 1
  voice: unknown = null
  onstart?: () => void
  onboundary?: (e: { charIndex: number; name?: string }) => void
  onend?: () => void
  onerror?: () => void
  constructor(public text: string) {}
}

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
  document.body.innerHTML = ''
})

async function setup() {
  vi.useFakeTimers()
  vi.stubGlobal('localStorage', { getItem: () => null, setItem() {}, removeItem() {} })
  resetMiles()
  const said: Utterance[] = []
  vi.stubGlobal('SpeechSynthesisUtterance', Utterance)
  vi.stubGlobal('speechSynthesis', {
    speaking: false,
    pending: false,
    getVoices: () => [],
    cancel: vi.fn<() => void>(),
    speak: (u: Utterance) => said.push(u),
  })
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [{ path: '/:any(.*)*', component: { template: '<p />' } }],
  })
  const wrapper = mount(AnnounceButton, { attachTo: document.body, global: { plugins: [router] } })
  await wrapper.vm.$nextTick()
  await wrapper.find('button').trigger('click')
  const tick = async (ms: number) => {
    vi.advanceTimersByTime(ms)
    await wrapper.vm.$nextTick()
  }
  return {
    wrapper,
    said,
    tick,
    lit: () => document.querySelectorAll('.caption__word.is-lit').length,
  }
}

describe('AnnounceButton', () => {
  it('fala com a voz de comandante, mais grave, quando ela foi comprada', async () => {
    equipped.value = ['captain']
    const { said, tick, wrapper } = await setup()
    await tick(1200)
    expect(said[1]!.pitch).toBe(0.6)
    equipped.value = []
    wrapper.unmount()
  })

  it('destrava a voz no próprio toque, como os celulares exigem', async () => {
    const { said, wrapper } = await setup()
    expect(said).toHaveLength(1)
    expect(said[0]!.volume).toBe(0)
    wrapper.unmount()
  })

  it('lê o aviso e acende a legenda palavra por palavra, mesmo sem a voz dizer onde está', async () => {
    const { said, tick, lit, wrapper } = await setup()
    await tick(1200)
    const line = said[1]!
    expect(line.lang).toBe('pt-BR')
    expect(line.pitch).toBe(1)
    expect(line.text).toContain('Abner Bolandim')
    const total = document.querySelectorAll('.caption__word').length
    expect(lit()).toBeLessThan(total)

    await tick(1500)
    const early = lit()
    expect(early).toBeGreaterThan(0)
    await tick(2000)
    expect(lit()).toBeGreaterThan(early)
    wrapper.unmount()
  })

  it('segue a voz quando ela diz em que palavra está', async () => {
    const { said, tick, lit, wrapper } = await setup()
    await tick(1200)
    said[1]!.onboundary?.({ charIndex: 0, name: 'word' })
    await tick(16)
    expect(lit()).toBe(1)
    wrapper.unmount()
  })

  it('no fim vira a primeira chamada para o portão, que fecha sozinha em 10 segundos', async () => {
    const { said, tick, wrapper } = await setup()
    await tick(1200)
    said[1]!.onend?.()
    await tick(700)
    const gate = document.querySelector('.caption--gate')
    expect(gate?.textContent).toContain('Primeira chamada')
    expect(gate?.textContent).toContain('Não perca o voo')
    expect(earned.value).not.toContain('announce')

    await tick(9000)
    expect(document.querySelector('.caption--gate')).not.toBeNull()
    await tick(1000)
    expect(earned.value).toContain('announce')
    expect(wrapper.find('button').text()).toContain('Aviso de embarque')
    wrapper.unmount()
  })

  it('o portão fica aberto enquanto o visitante aponta para ele, até fechar na mão', async () => {
    const { said, tick, wrapper } = await setup()
    await tick(1200)
    said[1]!.onend?.()
    await tick(700)

    document.querySelector('.caption--gate')!.dispatchEvent(new MouseEvent('mouseenter'))
    await tick(15_000)
    expect(document.querySelector('.caption--gate')).not.toBeNull()

    document.querySelector<HTMLButtonElement>('.caption__close')!.click()
    await tick(800)
    expect(document.querySelector('.caption--gate')).toBeNull()
    wrapper.unmount()
  })
})
