import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import TheFooter from '../layout/TheFooter.vue'

describe('TheFooter', () => {
  it('mostra os três contatos com links reais', () => {
    const hrefs = mount(TheFooter)
      .findAll('a')
      .map((a) => a.attributes('href'))

    expect(hrefs).toEqual([
      'mailto:contato.abnerbolandim@gmail.com',
      'https://www.linkedin.com/in/abnerbolandim',
      'https://github.com/abnerbolandim',
    ])
  })

  it('não abre o e-mail em nova aba', () => {
    const mail = mount(TheFooter).find('a[href^="mailto:"]')
    expect(mail.attributes('target')).toBeUndefined()
  })
})
