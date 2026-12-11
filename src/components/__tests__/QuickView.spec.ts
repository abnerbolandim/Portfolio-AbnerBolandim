import { beforeEach, describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { createMemoryHistory, createRouter } from 'vue-router'
import QuickView from '../layout/QuickView.vue'
import { openQuick, quickOpen, wantsQuick } from '@/utils/quick'

const router = createRouter({
  history: createMemoryHistory(),
  routes: [{ path: '/:any(.*)*', component: { template: '<p />' } }],
})

beforeEach(() => {
  setActivePinia(createPinia())
  quickOpen.value = false
  // jsdom has no modal dialogs
  HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
    this.open = true
  }
  HTMLDialogElement.prototype.close ??= function (this: HTMLDialogElement) {
    this.open = false
    this.dispatchEvent(new Event('close'))
  }
})

describe('QuickView', () => {
  it('mostra o essencial numa tela: disponibilidade, experiência, projetos e contato', () => {
    const wrapper = mount(QuickView, { global: { plugins: [router] } })
    const text = wrapper.text()
    expect(text).toContain('Abner Bolandim')
    expect(text).toContain('região de Campinas')
    expect(text).toContain('Desenvolvedor Full Stack Júnior')
    expect(text).toContain('AlfaTrailer')
    expect(text).toContain('UNINTER')
    // the work list is tech only: no welding or forklift
    expect(text).not.toContain('Soldador')
    expect(text).not.toContain('Empilhadeira')
    expect(wrapper.findAll('.quick__link')).toHaveLength(3)
    const hrefs = wrapper.findAll('a').map((a) => a.attributes('href'))
    expect(hrefs).toContain('mailto:contato.abnerbolandim@gmail.com')
    expect(hrefs).toContain('/cv/abner-bolandim-cv.pdf')
    expect(hrefs).toContain('https://www.linkedin.com/in/abnerbolandim')
  })

  it('fechar desliga a via rápida', async () => {
    openQuick()
    const wrapper = mount(QuickView, { global: { plugins: [router] } })
    await wrapper.find('.quick__close').trigger('click')
    expect(quickOpen.value).toBe(false)
  })

  it('um link com ?rapido abre direto no resumo', () => {
    expect(wantsQuick('?rapido')).toBe(true)
    expect(wantsQuick('?utm=x&rapido=1')).toBe(true)
    expect(wantsQuick('')).toBe(false)
  })
})
