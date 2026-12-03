import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { createPinia } from 'pinia'
import { createMemoryHistory, createRouter } from 'vue-router'
import App from '@/App.vue'

describe('App', () => {
  it('começa com o link para pular direto ao conteúdo', async () => {
    const router = createRouter({
      history: createMemoryHistory(),
      routes: [{ path: '/', component: { template: '<p>início</p>' } }],
    })
    await router.push('/')
    const wrapper = mount(App, { global: { plugins: [router, createPinia()] } })

    const first = wrapper.find('a')
    expect(first.classes()).toContain('skip-link')
    expect(first.attributes('href')).toBe('#conteudo')
    expect(wrapper.find('main#conteudo').exists()).toBe(true)
  })
})
