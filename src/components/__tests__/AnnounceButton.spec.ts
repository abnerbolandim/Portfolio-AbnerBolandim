import { afterEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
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

    const wrapper = mount(AnnounceButton, { attachTo: document.body })
    await wrapper.vm.$nextTick()
    await wrapper.find('button').trigger('click')
    expect(document.querySelector('.caption')?.textContent).toContain('Aviso aos passageiros')

    vi.advanceTimersByTime(1200)
    expect(said).toHaveLength(1)
    expect(said[0]!.lang).toBe('pt-BR')
    expect(said[0]!.text).toContain('Abner Bolandim')

    said[0]!.onend?.()
    await wrapper.vm.$nextTick()
    expect(earned.value).toContain('announce')
    expect(wrapper.find('button').text()).toContain('Aviso de embarque')
    wrapper.unmount()
  })
})
