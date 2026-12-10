import { afterEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'
import { mount } from '@vue/test-utils'
import SplitFlap from '../board/SplitFlap.vue'
import { flapClick } from '@/audio/flapSound'

vi.mock('@/audio/flapSound', () => ({ flapClick: vi.fn<() => void>() }))

const letters = (wrapper: ReturnType<typeof mount>) =>
  wrapper
    .findAll('.flaps__word')
    .map((w) =>
      w
        .findAll('.flap')
        .map((f) => f.attributes('data-top'))
        .join(''),
    )
    .join(' ')

afterEach(() => {
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

// a board below the fold: it only spins when the test scrolls it into view
function scrollable() {
  const seen: (() => void)[] = []
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      constructor(private cb: (e: { isIntersecting: boolean }[]) => void) {}
      observe() {
        seen.push(() => this.cb([{ isIntersecting: true }]))
      }
      disconnect() {}
    },
  )
  return () => seen.forEach((show) => show())
}

describe('SplitFlap', () => {
  it('lê o texto inteiro para leitores de tela', () => {
    const wrapper = mount(SplitFlap, {
      props: { segments: [{ text: 'Full Stack', amber: true }, { text: 'C# + React' }] },
    })
    expect(wrapper.find('.sr-only').text()).toBe('Full Stack C# + React')
    expect(wrapper.find('.flaps__row').attributes('aria-hidden')).toBe('true')
  })

  it('sem animação já mostra as letras no lugar, em maiúsculas', () => {
    const wrapper = mount(SplitFlap, {
      props: { segments: [{ text: 'Abner', amber: true }, { text: 'Bolandim' }], animate: false },
    })
    expect(letters(wrapper)).toBe('ABNER BOLANDIM')
    expect(wrapper.findAll('.flap.is-amber')).toHaveLength(5)
    expect(wrapper.findAll('.flaps__word')).toHaveLength(2)
  })

  it('guarda o texto uma vez só, sem letras repetidas para o Google', () => {
    const wrapper = mount(SplitFlap, {
      props: { segments: [{ text: 'Abner' }, { text: 'Bolandim' }], animate: false },
    })
    expect(wrapper.text()).toBe('Abner Bolandim')
  })

  it('não deixa um separador sozinho no fim da linha', () => {
    const wrapper = mount(SplitFlap, {
      props: { segments: [{ text: 'KodaPet · App' }], animate: false },
    })
    const words = wrapper.findAll('.flaps__word')
    expect(words).toHaveLength(2)
    // "·" travels with "App", with a gap between them
    expect(words[1]!.findAll('.flap').map((f) => f.attributes('data-top'))).toEqual([
      '·',
      'A',
      'P',
      'P',
    ])
    expect(words[1]!.find('.flaps__gap').exists()).toBe(true)
  })

  it('gira as palhetas e termina no texto certo', async () => {
    vi.useFakeTimers()
    const wrapper = mount(SplitFlap, { props: { segments: [{ text: 'Júnior' }] } })
    await wrapper.vm.$nextTick()
    expect(letters(wrapper)).not.toBe('JÚNIOR')

    await vi.runAllTimersAsync()
    expect(letters(wrapper)).toBe('JÚNIOR')
    expect(wrapper.find('.flap__fall').exists()).toBe(false)
  })

  it('roda de novo quando o texto muda', async () => {
    vi.useFakeTimers()
    const wrapper = mount(SplitFlap, { props: { segments: [{ text: 'Web' }] } })
    await vi.runAllTimersAsync()

    await wrapper.setProps({ segments: [{ text: 'Mobile' }] })
    await vi.runAllTimersAsync()
    expect(letters(wrapper)).toBe('MOBILE')
  })

  it('numa troca, só vira as letras que mudaram', async () => {
    vi.useFakeTimers()
    const wrapper = mount(SplitFlap, { props: { segments: [{ text: '10:59' }] } })
    await vi.runAllTimersAsync()

    await wrapper.setProps({ segments: [{ text: '10:58' }] })
    await wrapper.vm.$nextTick()
    // first letters stay put, only the last one is turning
    expect(letters(wrapper).slice(0, 4)).toBe('10:5')
    expect(letters(wrapper)).not.toBe('10:58')

    await vi.runAllTimersAsync()
    expect(letters(wrapper)).toBe('10:58')
  })

  it('uma linha que só aparece rolando a página gira logo, sem mostrar letras trocadas antes', async () => {
    vi.useFakeTimers()
    const scrollIn = scrollable()
    // the twentieth row of a long board
    const wrapper = mount(SplitFlap, {
      props: { segments: [{ text: 'Concluído' }], when: 'visible', delay: 20 * 120 },
    })
    vi.advanceTimersByTime(5000)
    scrollIn()
    await nextTick()
    expect(letters(wrapper)).toBe('CONCLUÍDO')

    // no waiting out the 2.4s meant for when the whole board was on screen
    vi.advanceTimersByTime(260)
    await nextTick()
    expect(letters(wrapper)).not.toBe('CONCLUÍDO')
    vi.advanceTimersByTime(3000)
    await nextTick()
    expect(letters(wrapper)).toBe('CONCLUÍDO')
  })
})

describe('SplitFlap mexido pelo mouse', () => {
  // each letter sits 100px to the right of the last, all on one line
  function laidOut(wrapper: ReturnType<typeof mount>) {
    wrapper.findAll('.flap').forEach((f, n) => {
      f.element.getBoundingClientRect = () =>
        ({ left: n * 100, top: 0, width: 50, height: 70 }) as DOMRect
    })
  }

  it('gira só as letras perto do ponteiro e devolve cada uma ao lugar', async () => {
    vi.useFakeTimers()
    // the rest a letter takes is timed on the same fake clock as its flips
    vi.spyOn(performance, 'now').mockImplementation(() => Date.now())
    const wrapper = mount(SplitFlap, { props: { segments: [{ text: 'ABCDE' }], animate: false } })
    laidOut(wrapper)
    const flaps = () => wrapper.findAll('.flap').map((f) => f.attributes('data-top'))

    // over the first letter: only it and the next one are within reach
    ;(wrapper.vm as unknown as { stir: (x: number, y: number, r: number) => void }).stir(
      25,
      35,
      120,
    )
    await vi.advanceTimersByTimeAsync(80)
    await nextTick()
    expect(wrapper.findAll('.flap__fall').length).toBeGreaterThan(0)
    expect(flaps().slice(2)).toEqual(['C', 'D', 'E'])

    await vi.advanceTimersByTimeAsync(400)
    await nextTick()
    expect(letters(wrapper)).toBe('ABCDE')
  })

  it('não gira de novo a mesma letra enquanto ela ainda descansa', async () => {
    vi.useFakeTimers()
    // the rest a letter takes is timed on the same fake clock as its flips
    vi.spyOn(performance, 'now').mockImplementation(() => Date.now())
    const wrapper = mount(SplitFlap, { props: { segments: [{ text: 'A' }], animate: false } })
    laidOut(wrapper)
    const { stir } = wrapper.vm as unknown as { stir: (x: number, y: number, r: number) => void }
    vi.mocked(flapClick).mockClear()
    for (let i = 0; i < 10; i++) {
      stir(25, 35, 120)
      await vi.advanceTimersByTimeAsync(40)
    }
    await vi.advanceTimersByTimeAsync(300)
    // two random letters, then home: three turns, never a second round
    expect(flapClick).toHaveBeenCalledTimes(3)
    expect(letters(wrapper)).toBe('A')
  })
})
