import { beforeEach, describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { createMemoryHistory, createRouter } from 'vue-router'
import HomeView from '../HomeView.vue'
import { projects } from '@/data/projects'

const stub = { template: '<div />' }

async function mountView() {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', component: stub },
      { path: '/:p(.*)*', name: 'project-detail', component: stub },
    ],
  })
  await router.push('/')
  return mount(HomeView, { global: { plugins: [router] } })
}

// the letters the board shows, read from the visible layer only
const board = (wrapper: Awaited<ReturnType<typeof mountView>>) =>
  wrapper
    .find('.hero__layer:not(.hero__sizer)')
    .findAll('.sr-only')
    .map((s) => s.text())

beforeEach(() => setActivePinia(createPinia()))

describe('HomeView', () => {
  it('vira o painel por fatos reais e volta ao nome', async () => {
    const wrapper = await mountView()
    const flip = wrapper.find('.hero__flip')
    expect(board(wrapper)).toEqual(['Abner Bolandim', 'Full Stack · C# + React'])

    await flip.trigger('click')
    expect(board(wrapper)[0]).toBe('Pronto')

    await flip.trigger('click')
    await flip.trigger('click')
    await flip.trigger('click')
    expect(board(wrapper)[1]).toBe(`${projects.length} projetos`)
    expect(flip.text()).toContain('5/5')

    await flip.trigger('click')
    expect(board(wrapper)[0]).toBe('Abner Bolandim')
  })

  it('mantém o título com o nome, seja qual for a tela do painel', async () => {
    const wrapper = await mountView()
    await wrapper.find('.hero__flip').trigger('click')
    expect(wrapper.find('h1 > .sr-only').text()).toBe('Abner Bolandim, Full Stack · C# + React')
  })
})
