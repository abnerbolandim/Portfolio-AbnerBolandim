import { afterEach, describe, expect, it, vi } from 'vitest'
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

// the home page opened from a ready-made link
async function setupFrom(path: string) {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [{ path: '/:p(.*)*', component: { template: '<p />' } }],
  })
  await router.push(path)
  return mount(RecruiterCheckin, { global: { plugins: [router] } })
}

afterEach(() => vi.unstubAllGlobals())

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

  it('um link pronto já abre o cartão respondido', async () => {
    const wrapper = await setupFrom('/?checkin=backend-node-presencial')
    expect(wrapper.find('.checkin__pass').text()).toContain(
      'Back-end · Node / TypeScript · Presencial',
    )
    expect(wrapper.find('input[value="node"]').element).toHaveProperty('checked', true)
  })

  it('link incompleto só marca o que veio', async () => {
    const wrapper = await setupFrom('/?checkin=mobile')
    expect(wrapper.find('.checkin__waiting').exists()).toBe(true)
    expect(wrapper.findAll('input:checked')).toHaveLength(1)
  })

  it('copia o link deste check-in', async () => {
    const writeText = vi.fn<(text: string) => Promise<void>>().mockResolvedValue(undefined)
    vi.stubGlobal('navigator', { clipboard: { writeText } })
    const wrapper = setup()
    await pick(wrapper, 'area', 'fullstack')
    await pick(wrapper, 'tech', 'react')
    await pick(wrapper, 'mode', 'hybrid')
    await wrapper.find('.checkin__copy').trigger('click')
    await new Promise((r) => setTimeout(r))
    expect(writeText).toHaveBeenCalledWith(
      'https://abnerbolandim.vercel.app/?checkin=fullstack-react-hibrido#checkin-pass',
    )
    expect(wrapper.find('.checkin__copy').text()).toBe('Link copiado')
  })
})
