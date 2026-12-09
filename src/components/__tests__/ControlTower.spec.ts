import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils'
import { createMemoryHistory, createRouter, type Router } from 'vue-router'
import ControlTower from '../layout/ControlTower.vue'
import { towerOpen } from '@/utils/tower'

// jsdom may not have the modal methods of <dialog>
beforeAll(() => {
  const proto = HTMLDialogElement.prototype
  proto.showModal ??= function (this: HTMLDialogElement) {
    this.open = true
  }
  proto.close ??= function (this: HTMLDialogElement) {
    this.open = false
    this.dispatchEvent(new Event('close'))
  }
})

const page = { template: '<p />' }
let router: Router
let wrapper: VueWrapper

async function setup() {
  router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', component: page },
      { path: '/projetos/:slug', component: page },
      { path: '/sobre', component: page },
    ],
  })
  await router.push('/')
  wrapper = mount(ControlTower, { global: { plugins: [router] }, attachTo: document.body })
  await wrapper.find('.tower-sign').trigger('click')
  await flushPromises()
}

async function say(text: string) {
  await wrapper.find('input').setValue(text)
  await wrapper.find('form').trigger('submit')
}

const said = () => wrapper.findAll('.tower__line').map((l) => l.text())

afterEach(() => {
  wrapper?.unmount()
  towerOpen.value = false
  vi.useRealTimers()
})

describe('ControlTower', () => {
  it('abre pela placa do rodapé, já com o campo pronto para digitar', async () => {
    await setup()
    expect(wrapper.find('dialog').element.open).toBe(true)
    expect(document.activeElement).toBe(wrapper.find('input').element)
    expect(said()).toEqual(['Torre na escuta. Digite AJUDA para ver os comandos.'])
  })

  it('mostra o que foi digitado e a resposta da torre', async () => {
    await setup()
    await say('sudo decolar')
    expect(said().slice(-2)).toEqual(['sudo decolar', 'Negativo. Nesta torre, quem dá as ordens sou eu.'])
    expect(wrapper.find('input').element.value).toBe('')
  })

  it('embarca: fecha a torre e abre o projeto depois de um instante', async () => {
    await setup()
    vi.useFakeTimers()
    await say('embarcar kanban')
    expect(said().slice(-1)[0]).toMatch(/^Embarque autorizado: Kanban/)
    expect(router.currentRoute.value.path).toBe('/')
    vi.advanceTimersByTime(700)
    await flushPromises()
    expect(router.currentRoute.value.path).toBe('/projetos/kanban-js')
    expect(wrapper.find('dialog').element.open).toBe(false)
  })

  it('a seta para cima traz de volta o último comando', async () => {
    await setup()
    await say('status')
    await wrapper.find('input').trigger('keydown', { key: 'ArrowUp' })
    expect(wrapper.find('input').element.value).toBe('status')
  })

  it('LIMPAR apaga a conversa', async () => {
    await setup()
    await say('ajuda')
    await say('limpar')
    expect(said()).toEqual([])
  })
})
