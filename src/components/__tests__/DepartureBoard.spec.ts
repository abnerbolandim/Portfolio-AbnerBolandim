import { describe, expect, it } from 'vitest'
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
})
