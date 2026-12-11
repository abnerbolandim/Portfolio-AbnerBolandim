import { describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import DepartureBoard, { type DepartureRow } from '../board/DepartureBoard.vue'

const rows: DepartureRow[] = [
  {
    id: 'a',
    time: 'MAI 2026',
    destination: 'Com print',
    place: 'Web',
    status: 'Concluído',
    tone: 'done',
    image: '/projetos/a.webp',
  },
  {
    id: 'b',
    time: 'ABR 2026',
    destination: 'Sem print',
    place: 'Web',
    status: 'Concluído',
    tone: 'done',
  },
  {
    id: 'c',
    time: 'JAN 2020',
    destination: 'Uma etapa',
    place: 'Americana',
    status: 'Concluído',
    tone: 'done',
    info: { period: 'jan 2020 — dez 2022', text: 'Onde comecei.' },
  },
]

const mountBoard = () =>
  mount(DepartureBoard, { props: { rows, columns: ['Início', 'Projeto', 'Plataforma', 'Status'] } })

describe('DepartureBoard', () => {
  it('liga o monitor com o print do projeto sob o mouse', async () => {
    const wrapper = mountBoard()
    await wrapper.findAll('tbody tr')[0]!.trigger('pointerenter', { pointerType: 'mouse' })
    expect(wrapper.find('.monitor img').attributes('src')).toBe('/projetos/a.webp')
    expect(wrapper.find('.monitor').text()).toContain('Com print')
  })

  it('desliga o monitor num projeto sem print e quando o mouse sai', async () => {
    const wrapper = mountBoard()
    const [withImage, without] = wrapper.findAll('tbody tr')
    await withImage!.trigger('pointerenter', { pointerType: 'mouse' })
    await without!.trigger('pointerenter', { pointerType: 'mouse' })
    expect(wrapper.find('.monitor').exists()).toBe(false)

    await withImage!.trigger('pointerenter', { pointerType: 'mouse' })
    await wrapper.find('table').trigger('pointerleave')
    expect(wrapper.find('.monitor').exists()).toBe(false)
  })

  it('não liga o monitor no toque', async () => {
    const wrapper = mountBoard()
    await wrapper.findAll('tbody tr')[0]!.trigger('pointerenter', { pointerType: 'touch' })
    expect(wrapper.find('.monitor').exists()).toBe(false)
  })

  it('numa etapa sem print, o monitor vira um letreiro com o período e o que foi feito', async () => {
    const wrapper = mountBoard()
    await wrapper.findAll('tbody tr')[2]!.trigger('pointerenter', { pointerType: 'mouse' })
    expect(wrapper.find('.monitor img').exists()).toBe(false)
    expect(wrapper.find('.monitor__text').text()).toContain('jan 2020 — dez 2022')
    expect(wrapper.find('.monitor__text').text()).toContain('Onde comecei.')
  })

  it('uma etapa abre o que foi feito sob o nome num clique ou toque, e fecha no seguinte', async () => {
    const wrapper = mountBoard()
    const more = wrapper.find('.board__more')
    expect(wrapper.findAll('.board__more')).toHaveLength(1) // only the row with notes
    expect(more.attributes('aria-expanded')).toBe('false')
    expect(wrapper.find('.board__note').exists()).toBe(false)

    await more.trigger('click')
    expect(more.attributes('aria-expanded')).toBe('true')
    expect(wrapper.find('.board__period').text()).toBe('jan 2020 — dez 2022')
    expect(wrapper.find('.board__note').text()).toContain('Onde comecei.')

    // the mouse leaving the board does not close it
    await wrapper.find('table').trigger('pointerleave')
    expect(wrapper.find('.board__note').exists()).toBe(true)

    await more.trigger('click')
    expect(wrapper.find('.board__note').exists()).toBe(false)
  })

  it('o monitor não liga sobre a etapa já aberta', async () => {
    const wrapper = mountBoard()
    await wrapper.find('.board__more').trigger('click')
    await wrapper.findAll('tbody tr')[2]!.trigger('pointerenter', { pointerType: 'mouse' })
    expect(wrapper.find('.monitor').exists()).toBe(false)
  })

  it('a linha que o mouse alcança gira as plaquinhas do status', async () => {
    vi.useFakeTimers()
    const wrapper = mountBoard()
    // the board finishes turning in first; a letter mid-turn is never interrupted
    await vi.advanceTimersByTimeAsync(3000)
    await wrapper.findAll('tbody tr')[1]!.trigger('pointerenter', { pointerType: 'mouse' })
    await vi.advanceTimersByTimeAsync(10)
    const row = wrapper.findAll('tbody tr')[1]!
    expect(row.findAll('.flap__fall').length).toBeGreaterThan(0)
    await vi.advanceTimersByTimeAsync(1500)
    expect(
      row
        .findAll('.flap')
        .map((f) => f.attributes('data-top'))
        .join(''),
    ).toBe('CONCLUÍDO')
    vi.useRealTimers()
  })
})
