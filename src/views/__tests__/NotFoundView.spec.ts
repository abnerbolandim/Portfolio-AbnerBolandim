import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { createMemoryHistory, createRouter } from 'vue-router'
import NotFoundView from '../NotFoundView.vue'

describe('NotFoundView', () => {
  it('mostra a partida cancelada com o endereço pedido e caminhos de volta', async () => {
    const router = createRouter({
      history: createMemoryHistory(),
      routes: [{ path: '/:pathMatch(.*)*', component: NotFoundView }],
    })
    await router.push('/nao-existe')
    const wrapper = mount(NotFoundView, { global: { plugins: [router] } })

    expect(wrapper.find('h1').text()).toContain('Partida cancelada')
    expect(wrapper.find('h1').text()).toContain('página não encontrada')
    expect(wrapper.find('.missing__strip').text()).toContain('/nao-existe')
    expect(wrapper.findAll('.missing__actions a').map((a) => a.attributes('href'))).toEqual([
      '/',
      '/projetos',
    ])
  })
})
