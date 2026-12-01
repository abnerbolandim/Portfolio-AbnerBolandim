import { afterEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import AboutView from '../AboutView.vue'

afterEach(() => vi.unstubAllGlobals())

describe('AboutView', () => {
  it('lista a experiência do mais novo ao mais antigo, sem a escola', () => {
    const titles = mount(AboutView)
      .findAll('.block:first-of-type .entry__title')
      .map((h) => h.text())
    expect(titles[0]).toBe('Desenvolvedor Full Stack Júnior')
    expect(titles[titles.length - 1]).toBe('Estágio em Desenvolvimento Full Stack')
    expect(titles).not.toContain('Técnico em Desenvolvimento de Sistemas')
  })

  it('deixa claro o que foi trabalho fora de TI', () => {
    const off = mount(AboutView).findAll('.entry.is-off')
    expect(off).toHaveLength(3)
    expect(off.every((e) => e.text().includes('fora de TI'))).toBe(true)
  })

  it('tem a âncora de contato com os três canais', () => {
    const contact = mount(AboutView).find('#contato')
    expect(contact.findAll('.contacts__link')).toHaveLength(3)
  })

  it('copia o e-mail e avisa', async () => {
    const writeText = vi.fn<(text: string) => Promise<void>>().mockResolvedValue(undefined)
    vi.stubGlobal('navigator', { clipboard: { writeText } })

    const wrapper = mount(AboutView)
    await wrapper.find('.contacts__copy').trigger('click')
    await flushPromises()

    expect(writeText).toHaveBeenCalledWith('contato.abnerbolandim@gmail.com')
    expect(wrapper.find('.contacts__copy').text()).toBe('Copiado')
  })
})
