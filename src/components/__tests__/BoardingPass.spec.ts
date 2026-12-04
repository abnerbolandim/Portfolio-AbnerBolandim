import { describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import BoardingPass from '../about/BoardingPass.vue'
import { earned, resetMiles } from '@/utils/miles'

describe('BoardingPass', () => {
  it('traz todos os canais e os dois currículos', () => {
    const wrapper = mount(BoardingPass)
    const hrefs = wrapper.findAll('a').map((a) => a.attributes('href'))
    expect(hrefs).toContain(
      'mailto:contato.abnerbolandim@gmail.com?subject=Contato%20pelo%20portf%C3%B3lio',
    )
    expect(hrefs).toContain('https://www.linkedin.com/in/abnerbolandim')
    expect(hrefs).toContain('https://github.com/abnerbolandim')
    expect(hrefs).toContain('/cv/abner-bolandim-cv.pdf')
    expect(hrefs).toContain('/cv/abner-bolandim-cv-en.pdf')
  })

  it('leva a empresa escrita no cartão para o assunto do e-mail', async () => {
    const wrapper = mount(BoardingPass)
    await wrapper.find('#pass-company').setValue('Acme')
    expect(wrapper.find('.pass__email').attributes('href')).toBe(
      'mailto:contato.abnerbolandim@gmail.com?subject=Contato%20pelo%20portf%C3%B3lio%20%C2%B7%20Acme',
    )
  })

  it('dá as milhas do currículo também por aqui', async () => {
    vi.stubGlobal('localStorage', { getItem: () => null, setItem() {}, removeItem() {} })
    resetMiles()
    const wrapper = mount(BoardingPass)
    const cv = wrapper.findAll('a').find((a) => a.attributes('href')?.startsWith('/cv/'))!
    cv.element.addEventListener('click', (e) => e.preventDefault())
    await cv.trigger('click')
    expect(earned.value).toContain('cv')
  })
})
