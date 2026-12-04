import { describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import TheFooter from '../layout/TheFooter.vue'

// the shortcuts sign and the passport book need a router; their own specs cover them
const opts = { global: { stubs: { KeyboardShortcuts: true, PassportBook: true } } }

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

describe('TheFooter e-mail', () => {
  it('copia o endereço ao clicar, porque nem todo mundo tem app de e-mail', async () => {
    const writeText = vi.fn<(text: string) => Promise<void>>().mockResolvedValue(undefined)
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true })
    const wrapper = mount(TheFooter, opts)
    const mail = wrapper.find('a[href^="mailto:"]')
    mail.element.addEventListener('click', (e) => e.preventDefault())

    await mail.trigger('click')
    await flushPromises()
    expect(writeText).toHaveBeenCalledWith('contato.abnerbolandim@gmail.com')
    expect(mail.text()).toBe('Copiado ✓')
  })
})
