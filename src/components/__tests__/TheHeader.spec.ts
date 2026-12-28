import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { createMemoryHistory, createRouter } from 'vue-router'
import TheHeader from '../layout/TheHeader.vue'

const stub = { template: '<div />' }

async function mountAt(path: string) {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', component: stub },
      { path: '/projetos/:slug?', component: stub },
      { path: '/sobre', component: stub },
    ],
  })
  await router.push(path)
  return mount(TheHeader, { global: { plugins: [router] } })
}

const current = (wrapper: Awaited<ReturnType<typeof mountAt>>) =>
  wrapper.findAll('nav [aria-current="page"]').map((a) => a.text())

describe('TheHeader', () => {
  it('marca Projetos também no detalhe de um projeto', async () => {
    expect(current(await mountAt('/projetos/koda-mobile'))).toEqual(['Projetos'])
  })

  it('não marca Contato junto com Trajetória', async () => {
    expect(current(await mountAt('/sobre#contato'))).toEqual(['Trajetória'])
  })

  it('leva para a página de sites para negócios', async () => {
    const link = (await mountAt('/')).findAll('nav a').find((a) => a.text() === 'Sites')
    expect(link?.attributes('href')).toBe('/sites')
  })

  it('marca só Partidas na página inicial', async () => {
    expect(current(await mountAt('/'))).toEqual(['Partidas'])
  })
})
