import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import BoardingPass from '../about/BoardingPass.vue'

describe('BoardingPass', () => {
  it('traz todos os canais e os dois currículos', () => {
    const wrapper = mount(BoardingPass)
    const hrefs = wrapper.findAll('a').map((a) => a.attributes('href'))
    expect(hrefs).toContain('mailto:contato.abnerbolandim@gmail.com')
    expect(hrefs).toContain('https://www.linkedin.com/in/abnerbolandim')
    expect(hrefs).toContain('https://github.com/abnerbolandim')
    expect(hrefs).toContain('/cv/abner-bolandim-cv.pdf')
    expect(hrefs).toContain('/cv/abner-bolandim-cv-en.pdf')
  })
})
