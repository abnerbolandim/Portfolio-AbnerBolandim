import { beforeEach, describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import { createMemoryHistory, createRouter } from 'vue-router'
import HomeView from '../HomeView.vue'
import { projects } from '@/data/projects'
import { hintsDone } from '@/utils/hints'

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

  it('no celular, arrastar o dedo de lado mexe o painel sem virar a tela', async () => {
    const wrapper = await mountView()
    const hero = wrapper.find('.hero__board')
    const touch = (type: string, x: number) =>
      hero.trigger(type, { pointerType: 'touch', clientX: x, clientY: 50 })

    hintsDone.value = []
    expect(wrapper.find('.touch-hint').exists()).toBe(true)

    await touch('pointerdown', 20)
    await touch('pointermove', 120)
    expect(hero.classes()).toContain('is-near')
    // the swipe tip has done its job
    expect(wrapper.find('.touch-hint').exists()).toBe(false)
    await touch('pointerleave', 120)
    await hero.trigger('click')
    expect(board(wrapper)[0]).toBe('Abner Bolandim')

    // a plain tap still flips the board
    await touch('pointerdown', 40)
    await touch('pointerleave', 40)
    await hero.trigger('click')
    expect(board(wrapper)[0]).toBe('Pronto')
  })

  it('sem o dedo encostado, o toque não mexe o painel', async () => {
    const wrapper = await mountView()
    const hero = wrapper.find('.hero__board')
    await hero.trigger('pointermove', { pointerType: 'touch', clientX: 80, clientY: 50 })
    expect(hero.classes()).not.toContain('is-near')
  })

  it('mantém o título com o nome, seja qual for a tela do painel', async () => {
    const wrapper = await mountView()
    await wrapper.find('.hero__flip').trigger('click')
    expect(wrapper.find('h1 > .sr-only').text()).toBe('Abner Bolandim, Full Stack · C# + React')
  })
})
