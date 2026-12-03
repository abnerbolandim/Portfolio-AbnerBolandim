import { beforeEach, describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import { createMemoryHistory, createRouter } from 'vue-router'
import PassportStrip from '../layout/PassportStrip.vue'
import { resetPassport, stamp, stopFor, visited } from '@/utils/passport'

const router = createRouter({
  history: createMemoryHistory(),
  routes: [{ path: '/:p(.*)*', component: { template: '<div />' } }],
})
const mountStrip = () => mount(PassportStrip, { global: { plugins: [router] } })

beforeEach(resetPassport)

describe('passaporte', () => {
  it('liga cada página à sua parada', () => {
    expect(stopFor('home')).toBe('departures')
    expect(stopFor('project-detail')).toBe('project')
    expect(stopFor('about')).toBe('journey')
    expect(stopFor('not-found')).toBeUndefined()
  })

  it('carimba cada parada uma vez só', () => {
    stamp('projects')
    stamp('projects')
    expect(visited.value).toEqual(['projects'])
  })

  it('mostra os carimbos da visita e as paradas que faltam', () => {
    stamp('departures')
    stamp('projects')
    const wrapper = mountStrip()
    expect(wrapper.findAll('.is-stamped')).toHaveLength(2)
    expect(wrapper.find('.passport__count').text()).toBe('2/5')
    expect(wrapper.find('.passport__complete').exists()).toBe(false)
  })

  it('com a rota completa, convida para o contato', () => {
    for (const stop of ['departures', 'projects', 'project', 'journey', 'contact'] as const) {
      stamp(stop)
    }
    const wrapper = mountStrip()
    expect(wrapper.find('.passport__complete').text()).toContain('Rota completa')
    expect(wrapper.find('.passport__talk').attributes('href')).toBe('/sobre#contato')
  })
})
