import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { flushPromises, mount, type VueWrapper } from '@vue/test-utils'
import { createMemoryHistory, createRouter, type Router } from 'vue-router'
import KeyboardShortcuts from '../layout/KeyboardShortcuts.vue'
import { planeOn, setPlane } from '@/utils/plane'

// jsdom may not have the modal methods of <dialog>
beforeAll(() => {
  const proto = HTMLDialogElement.prototype
  proto.showModal ??= function (this: HTMLDialogElement) {
    this.open = true
  }
  proto.close ??= function (this: HTMLDialogElement) {
    this.open = false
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
      { path: '/projetos', component: page },
      { path: '/sobre', component: page },
    ],
  })
  await router.push('/')
  wrapper = mount(KeyboardShortcuts, { global: { plugins: [router] }, attachTo: document.body })
}

const press = (key: string, init: KeyboardEventInit = {}, target: EventTarget = document.body) =>
  target.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, ...init }))

// a small in-memory storage, so each test starts clean
const store = new Map<string, string>()
beforeEach(() => {
  store.clear()
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => store.set(k, v),
  })
})
afterEach(() => {
  wrapper?.unmount()
  vi.unstubAllGlobals()
})

describe('KeyboardShortcuts', () => {
  it('leva para a plataforma do número apertado', async () => {
    await setup()
    press('2')
    await flushPromises()
    expect(router.currentRoute.value.path).toBe('/projetos')

    press('4')
    await flushPromises()
    expect(router.currentRoute.value.fullPath).toBe('/sobre#contato')
  })

  it('não atrapalha quem está digitando ou usando Ctrl', async () => {
    await setup()
    const input = document.createElement('input')
    document.body.append(input)
    press('2', {}, input)
    press('3', { ctrlKey: true })
    await flushPromises()
    expect(router.currentRoute.value.path).toBe('/')
    input.remove()
  })

  it('abre a placa com ] e pelo botão do rodapé', async () => {
    await setup()
    const dialog = wrapper.find('dialog').element as HTMLDialogElement
    press(']')
    await flushPromises()
    expect(dialog.open).toBe(true)
    press(']')
    expect(dialog.open).toBe(false)

    await wrapper.find('.keys-sign').trigger('click')
    await flushPromises()
    expect(dialog.open).toBe(true)
  })

  it('pode ser desligado, e lembra a escolha', async () => {
    await setup()
    // the switch lives on the board, so open it first
    await wrapper.find('.keys-sign').trigger('click')
    await flushPromises()
    await wrapper.find('input[type="checkbox"]').setValue(false)
    press('2')
    await flushPromises()
    expect(router.currentRoute.value.path).toBe('/')
    expect(localStorage.getItem('shortcuts')).toBe('off')
  })

  it('liga e desliga o avião do mouse com A, e lembra a escolha', async () => {
    await setup()
    setPlane(true)
    press('a')
    expect(planeOn.value).toBe(false)
    expect(localStorage.getItem('plane')).toBe('off')
    press('A')
    expect(planeOn.value).toBe(true)
  })
})
