import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { createPinia } from 'pinia'
import { createMemoryHistory, createRouter } from 'vue-router'
import NotFoundView from '../NotFoundView.vue'

describe('NotFoundView', () => {
  it('mostra a partida cancelada com o endereço pedido e caminhos de volta', async () => {
    const router = createRouter({
      history: createMemoryHistory(),
      routes: [{ path: '/:pathMatch(.*)*', component: NotFoundView }],
    })
    await router.push('/nao-existe')
    const wrapper = mount(NotFoundView, { global: { plugins: [router, createPinia()] } })

    expect(wrapper.find('h1').text()).toContain('Partida cancelada')
    expect(wrapper.find('h1').text()).toContain('página não encontrada')
    expect(wrapper.find('.missing__strip').text()).toContain('/nao-existe')
    expect(wrapper.findAll('.missing__actions a').map((a) => a.attributes('href'))).toEqual([
      '/',
      '/projetos',
    ])
  })

  it('sugere voos alternativos parecidos com o endereço digitado', async () => {
    const router = createRouter({
      history: createMemoryHistory(),
      routes: [
        { path: '/projetos/:slug', name: 'project-detail', component: NotFoundView },
        { path: '/:pathMatch(.*)*', component: NotFoundView },
      ],
    })
    await router.push('/spotfy')
    const wrapper = mount(NotFoundView, { global: { plugins: [router, createPinia()] } })

    expect(wrapper.find('#alt-title').text()).toBe('Voos alternativos')
    expect(wrapper.find('.board__link').attributes('href')).toBe('/projetos/spotify-clone')
  })
})
