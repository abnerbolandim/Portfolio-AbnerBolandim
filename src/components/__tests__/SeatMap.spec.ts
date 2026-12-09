import { afterEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { defineComponent, ref } from 'vue'
import SeatMap from '../about/SeatMap.vue'
import BoardingPass from '../about/BoardingPass.vue'
import { earned, resetMiles } from '@/utils/miles'
import type { Seat } from '@/utils/seats'

afterEach(() => vi.unstubAllGlobals())

// the two side by side, as on the About page
const Contact = defineComponent({
  components: { SeatMap, BoardingPass },
  setup: () => ({ seat: ref<Seat>() }),
  template: '<SeatMap v-model="seat" /><BoardingPass :seat="seat" />',
})

describe('SeatMap', () => {
  it('o assento escolhido vai para o cartão e para o e-mail', async () => {
    vi.stubGlobal('localStorage', { getItem: () => null, setItem() {}, removeItem() {} })
    resetMiles()
    const wrapper = mount(Contact)
    await wrapper.find('input[value="1C"]').setValue(true)

    expect(wrapper.find('.pass__band').text()).toContain('AB 2026 · 1C')
    expect(wrapper.find('.cabin__picked').text()).toContain('Assento 1C')
    const href = decodeURIComponent(wrapper.find('.pass__email').attributes('href')!)
    expect(href).toContain('subject=Contato pelo portfólio · Vaga efetiva')
    expect(href).toContain('body=Olá, Abner! Vi seu portfólio e tenho uma vaga que pode combinar com você.')
    expect(earned.value).toContain('seat')
  })

  it('assento ocupado não pode ser escolhido', () => {
    const wrapper = mount(SeatMap)
    expect(wrapper.find('input[value="1B"]').attributes('disabled')).toBeDefined()
    expect(wrapper.find('input[value="1A"]').attributes('disabled')).toBeUndefined()
  })
})
