import { afterEach, describe, expect, it, vi } from 'vitest'
import { mount, type VueWrapper } from '@vue/test-utils'
import { createMemoryHistory, createRouter } from 'vue-router'
import SecretBoard from '../layout/SecretBoard.vue'
import { secretOpen } from '@/utils/secret'

let wrapper: VueWrapper

async function setup() {
  vi.spyOn(console, 'info').mockImplementation(() => {})
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [{ path: '/:any(.*)*', component: { template: '<p />' } }],
  })
  await router.push('/')
  wrapper = mount(SecretBoard, { global: { plugins: [router] }, attachTo: document.body })
}

const type = (text: string, target: EventTarget = document.body) => {
  for (const key of text)
    target.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }))
}

afterEach(() => {
  wrapper?.unmount()
  secretOpen.value = false
  vi.restoreAllMocks()
})

describe('SecretBoard', () => {
  it('aparece quando alguém digita "abner" fora dos campos', async () => {
    await setup()
    type('xxabne')
    await wrapper.vm.$nextTick()
    expect(wrapper.find('.secret').exists()).toBe(false)

    type('r')
    await wrapper.vm.$nextTick()
    expect(wrapper.find('.secret').text()).toContain('painel secreto')
    expect(wrapper.find('.secret a').attributes('href')).toBe('/sobre#contato')
  })

  it('ignora o que é digitado dentro de um campo', async () => {
    await setup()
    const input = document.createElement('input')
    document.body.append(input)
    type('abner', input)
    await wrapper.vm.$nextTick()
    expect(wrapper.find('.secret').exists()).toBe(false)
    input.remove()
  })
})
