import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import TheFooter from '../layout/TheFooter.vue'

// the shortcuts sign needs a router; its own spec covers it
const opts = { global: { stubs: { KeyboardShortcuts: true } } }

describe('TheFooter', () => {
  it('mostra os três contatos com links reais', () => {
    const hrefs = mount(TheFooter, opts)
      .findAll('a')
      .map((a) => a.attributes('href'))

    expect(hrefs).toEqual([
      'mailto:contato.abnerbolandim@gmail.com',
      'https://www.linkedin.com/in/abnerbolandim',
      'https://github.com/abnerbolandim',
    ])
  })

  it('não abre o e-mail em nova aba', () => {
    const mail = mount(TheFooter, opts).find('a[href^="mailto:"]')
    expect(mail.attributes('target')).toBeUndefined()
  })
})
