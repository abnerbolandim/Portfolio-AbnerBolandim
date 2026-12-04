import { beforeEach, describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { createMemoryHistory, createRouter } from 'vue-router'
import ProjectsView from '../ProjectsView.vue'
import { projects } from '@/data/projects'

const stub = { template: '<div />' }

async function mountView() {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/projetos', component: stub },
      { path: '/projetos/:slug', name: 'project-detail', component: stub },
    ],
  })
  await router.push('/projetos')
  return mount(ProjectsView, { global: { plugins: [router] } })
}

beforeEach(() => setActivePinia(createPinia()))

describe('ProjectsView', () => {
  it('mostra todos os projetos no painel', async () => {
    const wrapper = await mountView()
    expect(wrapper.findAll('tbody tr')).toHaveLength(projects.length)
    expect(wrapper.find('.projects__board .sr-only').text()).toBe(
      `Todos ${projects.length} projetos`,
    )
  })

  it('filtra pela plataforma e atualiza a contagem', async () => {
    const wrapper = await mountView()
    const csharp = wrapper.findAll('.filter button').find((b) => b.text().startsWith('C#'))!
    await csharp.trigger('click')

    const expected = projects.filter((p) => p.category === 'csharp').length
    expect(csharp.attributes('aria-pressed')).toBe('true')
    expect(wrapper.findAll('tbody tr')).toHaveLength(expected)
    expect(wrapper.find('[aria-live]').text()).toBe(`${expected} projetos na lista`)
  })

  it('dá o crédito do EduCsg nos projetos em dupla', async () => {
    const wrapper = await mountView()
    const kodapet = projects.find((p) => p.collaborators?.length)!
    const row = wrapper.findAll('tbody tr').find((tr) => tr.text().includes(kodapet.title))!
    expect(row.find('.board__detail').text()).toContain('com EduCsg')
  })

  it('reordena o painel: mais antigos e de A a Z', async () => {
    const wrapper = await mountView()
    const titles = () => wrapper.findAll('.board__link').map((a) => a.text())
    const newest = titles()

    const buttons = wrapper.findAll('.sort button')
    await buttons[1]!.trigger('click')
    expect(titles()).toEqual([...newest].reverse())

    await buttons[2]!.trigger('click')
    const az = titles()
    expect(az).toEqual([...az].sort((a, b) => a.localeCompare(b, 'pt')))
    expect(buttons[2]!.attributes('aria-pressed')).toBe('true')
  })
})
