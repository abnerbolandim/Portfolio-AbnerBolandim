import { beforeEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { createMemoryHistory, createRouter } from 'vue-router'
import ProjectLookup from '../projects/ProjectLookup.vue'

const router = createRouter({
  history: createMemoryHistory(),
  routes: [{ path: '/:p(.*)*', name: 'project-detail', component: { template: '<div />' } }],
})

const mountLookup = () =>
  mount(ProjectLookup, {
    props: { labelledby: 'x' },
    global: { plugins: [router] },
  })

const titles = (wrapper: ReturnType<typeof mountLookup>) =>
  wrapper.findAll('.board__link').map((a) => a.text())

beforeEach(() => setActivePinia(createPinia()))

describe('ProjectLookup', () => {
  it('mostra os destaques antes de qualquer busca', () => {
    expect(titles(mountLookup())).toHaveLength(3)
  })

  it('filtra pela tecnologia digitada, sem ligar para acento ou maiúscula', async () => {
    vi.useFakeTimers()
    const wrapper = mountLookup()
    await wrapper.find('input').setValue('flutter')
    vi.advanceTimersByTime(400)
    await wrapper.vm.$nextTick()
    expect(titles(wrapper)).toEqual(['Quiz Simples', 'Cares · App'])
    vi.useRealTimers()
  })

  it('a sugestão busca na hora e, clicada de novo, volta aos destaques', async () => {
    const wrapper = mountLookup()
    const csharp = wrapper.findAll('.lookup__chip').find((b) => b.text() === 'C#')!
    await csharp.trigger('click')
    expect(titles(wrapper)).toHaveLength(3)
    expect(titles(wrapper)[0]).toBe('AlfaTrailer · Aplicação interna')
    expect(csharp.attributes('aria-pressed')).toBe('true')

    await csharp.trigger('click')
    expect(titles(wrapper)).toHaveLength(3)
  })

  it('avisa quando não há partidas', async () => {
    vi.useFakeTimers()
    const wrapper = mountLookup()
    await wrapper.find('input').setValue('cobol')
    vi.advanceTimersByTime(400)
    await wrapper.vm.$nextTick()
    expect(wrapper.find('.lookup__none').text()).toContain('cobol')
    vi.useRealTimers()
  })
})
