import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import GateSign from '../about/GateSign.vue'
import { seatAt } from '@/utils/seats'

describe('GateSign', () => {
  it('mostra o embarque aberto e chama o assento escolhido', async () => {
    const wrapper = mount(GateSign)
    expect(wrapper.text()).toContain('Portão')
    expect(wrapper.text()).toContain('Embarque imediato')

    await wrapper.setProps({ seat: seatAt(1, 'B') })
    expect(wrapper.text()).toContain('Última chamada · 2B')
  })
})
