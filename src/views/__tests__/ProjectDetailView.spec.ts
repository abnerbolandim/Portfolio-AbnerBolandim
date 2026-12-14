import { describe, expect, it, vi } from 'vitest'
import { flushPromises, mount, RouterLinkStub } from '@vue/test-utils'
import { createPinia } from 'pinia'
import ProjectDetailView from '../ProjectDetailView.vue'

const mountDetail = (slug: string) =>
  mount(ProjectDetailView, {
    props: { slug },
    global: { plugins: [createPinia()], stubs: { RouterLink: RouterLinkStub } },
  })

const linkTitles = (wrapper: ReturnType<typeof mountDetail>, selector: string) =>
  wrapper.findAll(`${selector} a`).map((a) => a.text())

describe('ProjectDetailView', () => {
  it('mostra crédito, minha parte e aviso de código privado no KodaPet', () => {
    const text = mountDetail('koda-mobile').text()
    expect(text).toContain('EduCsg')
    expect(text).toContain('cerca de 65%')
    expect(text).toContain('repositório privado')
  })

  it('lista as outras partes do mesmo produto', () => {
    expect(linkTitles(mountDetail('koda-mobile'), '.detail__group')).toEqual([
      'KodaPet · Landing page',
      'KodaPet · Backend',
    ])
  })

  it('não mostra grupo em projeto solto', () => {
    expect(mountDetail('kanban-js').find('.detail__group').exists()).toBe(false)
  })

  it('separa a descrição em parágrafos', () => {
    expect(mountDetail('koda-mobile').findAll('.detail__plate p').length).toBeGreaterThan(1)
  })

  it('não oferece projeto mais novo no primeiro da lista', () => {
    const pager = mountDetail('gestao-oficina').find('.detail__pager').text()
    expect(pager).toContain('Mais antigo')
    expect(pager).not.toContain('Mais novo')
  })

  it('mostra início, plataforma, tipo e status no portão', () => {
    const strip = mountDetail('koda-mobile').find('.gate__strip').text()
    expect(strip).toContain('abr 2026')
    expect(strip).toContain('Mobile')
    expect(strip).toContain('Produto')
    expect(strip).toContain('Concluído')
  })

  it('avisa quando o projeto não existe', () => {
    expect(mountDetail('nao-existe').text()).toContain('Projeto não encontrado')
  })

  it('copia o link do projeto para compartilhar no computador', async () => {
    const writeText = vi.fn<(text: string) => Promise<void>>().mockResolvedValue(undefined)
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true })
    const wrapper = mountDetail('portfolio-edson')
    const button = wrapper.find('.info__share')
    expect(button.text()).toBe('Compartilhar')

    await button.trigger('click')
    await flushPromises()
    expect(writeText).toHaveBeenCalledWith(location.href)
    expect(button.text()).toBe('Link copiado ✓')
  })
})
