import { afterEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import SplitFlap from '../board/SplitFlap.vue'

const letters = (wrapper: ReturnType<typeof mount>) =>
  wrapper
    .findAll('.flaps__word')
    .map((w) =>
      w
        .findAll('.flap__top')
        .map((f) => f.find('span').attributes('data-c'))
        .join(''),
    )
    .join(' ')

afterEach(() => vi.useRealTimers())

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
    expect(words[1]!.findAll('.flap__top').map((f) => f.find('span').attributes('data-c'))).toEqual(
      ['·', 'A', 'P', 'P'],
    )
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
})
