import { afterEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { createMemoryHistory, createRouter } from 'vue-router'
import AnnounceButton from '../board/AnnounceButton.vue'
import { earned, resetMiles } from '@/utils/miles'

class Utterance {
  lang = ''
  rate = 1
  voice: unknown = null
  onboundary?: (e: { charIndex: number }) => void
  onend?: () => void
  onerror?: () => void
  constructor(public text: string) {}
}

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('AnnounceButton', () => {
  it('toca o chime, lê o aviso com legenda e dá as milhas no fim', async () => {
    vi.useFakeTimers()
    vi.stubGlobal('localStorage', { getItem: () => null, setItem() {}, removeItem() {} })
    resetMiles()
    const said: Utterance[] = []
    vi.stubGlobal('SpeechSynthesisUtterance', Utterance)
    vi.stubGlobal('speechSynthesis', {
      getVoices: () => [],
      cancel: vi.fn<() => void>(),
      speak: (u: Utterance) => said.push(u),
    })

    const router = createRouter({
      history: createMemoryHistory(),
      routes: [{ path: '/:any(.*)*', component: { template: '<p />' } }],
    })
    const wrapper = mount(AnnounceButton, {
      attachTo: document.body,
      global: { plugins: [router] },
    })
    await wrapper.vm.$nextTick()
    await wrapper.find('button').trigger('click')
    expect(document.querySelector('.caption')?.textContent).toContain('Aviso aos passageiros')

    vi.advanceTimersByTime(1200)
    expect(said).toHaveLength(1)
    expect(said[0]!.lang).toBe('pt-BR')
    expect(said[0]!.text).toContain('Abner Bolandim')

    // when the voice ends, the caption becomes the call to the contact gate
    said[0]!.onend?.()
    await wrapper.vm.$nextTick()
    expect(document.querySelector('.caption--gate')?.textContent).toContain('Ir ao portão')
    expect(earned.value).not.toContain('announce')

    // and it closes by itself five seconds later
    vi.advanceTimersByTime(5000)
    await wrapper.vm.$nextTick()
    expect(earned.value).toContain('announce')
    expect(wrapper.find('button').text()).toContain('Aviso de embarque')
    wrapper.unmount()
  })

  it('o portão fica aberto enquanto o visitante aponta para ele, até fechar na mão', async () => {
    vi.useFakeTimers()
    vi.stubGlobal('localStorage', { getItem: () => null, setItem() {}, removeItem() {} })
    const said: Utterance[] = []
    vi.stubGlobal('SpeechSynthesisUtterance', Utterance)
    vi.stubGlobal('speechSynthesis', {
      getVoices: () => [],
      cancel: vi.fn<() => void>(),
      speak: (u: Utterance) => said.push(u),
    })
    const router = createRouter({
      history: createMemoryHistory(),
      routes: [{ path: '/:any(.*)*', component: { template: '<p />' } }],
    })
    const wrapper = mount(AnnounceButton, {
      attachTo: document.body,
      global: { plugins: [router] },
    })
    await wrapper.vm.$nextTick()
    await wrapper.find('button').trigger('click')
    vi.advanceTimersByTime(1200)
    said[0]!.onend?.()
    await wrapper.vm.$nextTick()

    const gate = document.querySelector<HTMLElement>('.caption--gate')!
    gate.dispatchEvent(new MouseEvent('mouseenter'))
    vi.advanceTimersByTime(8000)
    await wrapper.vm.$nextTick()
    expect(document.querySelector('.caption--gate')).not.toBeNull()

    document.querySelector<HTMLButtonElement>('.caption__close')!.click()
    await wrapper.vm.$nextTick()
    vi.advanceTimersByTime(500)
    await wrapper.vm.$nextTick()
    expect(document.querySelector('.caption--gate')).toBeNull()
    wrapper.unmount()
  })
})
