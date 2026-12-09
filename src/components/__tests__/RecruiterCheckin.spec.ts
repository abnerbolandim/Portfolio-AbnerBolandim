import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { createMemoryHistory, createRouter } from 'vue-router'
import RecruiterCheckin from '../board/RecruiterCheckin.vue'

function setup() {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [{ path: '/:p(.*)*', component: { template: '<p />' } }],
  })
  return mount(RecruiterCheckin, { global: { plugins: [router] } })
}

const pick = (wrapper: ReturnType<typeof setup>, name: string, value: string) =>
  wrapper.find(`input[name="checkin-${name}"][value="${value}"]`).setValue(true)

describe('RecruiterCheckin', () => {
  it('pede as três respostas antes de emitir o cartão', async () => {
    const wrapper = setup()
    expect(wrapper.findAll('fieldset')).toHaveLength(3)
    await pick(wrapper, 'area', 'fullstack')
    await pick(wrapper, 'tech', 'csharp')
    expect(wrapper.find('.checkin__waiting').exists()).toBe(true)
    await pick(wrapper, 'mode', 'remote')
    expect(wrapper.find('.checkin__waiting').exists()).toBe(false)
  })

  it('o cartão traz a vaga, o trabalho, os projetos e a disponibilidade real', async () => {
    const wrapper = setup()
    await pick(wrapper, 'area', 'fullstack')
    await pick(wrapper, 'tech', 'react')
    await pick(wrapper, 'mode', 'hybrid')
    const pass = wrapper.find('.checkin__pass').text()
    expect(pass).toContain('Full stack · React · Híbrido')
    expect(pass).toContain('Desenvolvedor Full Stack Júnior')
    expect(pass).toContain('AlfaTrailer · Aplicação interna')
    expect(pass).toContain('região de Campinas, Americana e Piracicaba')
    expect(pass).toContain('Nível: júnior.')
  })

  it('refazer limpa as respostas', async () => {
    const wrapper = setup()
    await pick(wrapper, 'area', 'mobile')
    await pick(wrapper, 'tech', 'flutter')
    await pick(wrapper, 'mode', 'onsite')
    await wrapper.find('.checkin__again').trigger('click')
    expect(wrapper.find('.checkin__waiting').exists()).toBe(true)
    expect(wrapper.findAll('input:checked')).toHaveLength(0)
  })
})
