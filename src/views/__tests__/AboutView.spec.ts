import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount } from '@vue/test-utils'
import AboutView from '../AboutView.vue'
import { existsSync } from 'node:fs'
import { endBoot } from '@/utils/later'

// as if the site were already open, so every section renders at once (AfterPaint has its own test)
beforeAll(endBoot)
afterEach(() => vi.unstubAllGlobals())

describe('AboutView', () => {
  it('lista a experiência do mais novo ao mais antigo, sem a escola', () => {
    const titles = mount(AboutView)
      .findAll('section[aria-labelledby="exp"] .entry__title')
      .map((h) => h.text())
    expect(titles[0]).toBe('Desenvolvedor Full Stack Júnior')
    expect(titles[titles.length - 1]).toBe('Estágio em Desenvolvimento Full Stack')
    expect(titles).not.toContain('Técnico em Desenvolvimento de Sistemas')
  })

  it('mostra a rota Brasil, Portugal e de volta ao Brasil no painel', () => {
    const route = mount(AboutView).find('.about__route')
    expect(route.find('.sr-only').text()).toBe('Brasil · Portugal · Brasil')
    expect(route.findAll('.flap.is-amber')).toHaveLength(6)
  })

  it('deixa claro o que foi trabalho fora de TI', () => {
    const off = mount(AboutView).findAll('.entry.is-off')
    expect(off).toHaveLength(3)
    expect(off.every((e) => e.text().includes('fora de TI'))).toBe(true)
  })

  it('tem a âncora de contato com os três canais', () => {
    const contact = mount(AboutView).find('#contato')
    const links = contact.findAll('.pass a').map((a) => a.attributes('href'))
    expect(links.some((h) => h?.startsWith('mailto:contato.abnerbolandim@gmail.com'))).toBe(true)
    expect(links).toContain('https://www.linkedin.com/in/abnerbolandim')
    expect(links).toContain('https://github.com/abnerbolandim')
  })

  it('oferece o CV em PDF no topo e no contato, em português e inglês', () => {
    const wrapper = mount(AboutView)
    const expected = ['/cv/abner-bolandim-cv.pdf', '/cv/abner-bolandim-cv-en.pdf']
    const hrefs = (selector: string) =>
      wrapper.findAll(`${selector} a`).map((a) => a.attributes('href'))

    expect(hrefs('.about__cv')).toEqual(expected)
    expect(hrefs('#contato .pass__links li:nth-child(n+3)')).toEqual(expected)
    for (const href of expected) expect(existsSync(`public${href}`)).toBe(true)
  })

  it('copia o e-mail e carimba o cartão', async () => {
    const writeText = vi.fn<(text: string) => Promise<void>>().mockResolvedValue(undefined)
    vi.stubGlobal('navigator', { clipboard: { writeText } })

    const wrapper = mount(AboutView)
    await wrapper.find('.pass__copy').trigger('click')
    await flushPromises()

    expect(writeText).toHaveBeenCalledWith('contato.abnerbolandim@gmail.com')
    expect(wrapper.find('.pass__stamp').text()).toBe('E-mail copiado')
  })
})
