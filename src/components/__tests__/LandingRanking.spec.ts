import { afterEach, describe, expect, it, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import LandingGame from '../projects/LandingGame.vue'
import { earned, resetMiles } from '@/utils/miles'
import { RANK_KEY } from '@/utils/ranking'

// every flight lands at once, with 700 points
vi.mock('@/utils/landing', async (original) => ({
  ...(await original<typeof import('@/utils/landing')>()),
  outcome: () => 'landed',
  score: () => 700,
}))

afterEach(() => {
  vi.unstubAllGlobals()
  document.body.innerHTML = ''
})

function setup(stored: Record<string, string> = {}) {
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => stored[k] ?? null,
    setItem: (k: string, v: string) => (stored[k] = v),
    removeItem: (k: string) => delete stored[k],
  })
  resetMiles()
  let frame: FrameRequestCallback | undefined
  vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => ((frame = cb), 1))
  const wrapper = mount(LandingGame, { attachTo: document.body })
  const fly = async () => {
    await wrapper.find('.game__panel button').trigger('click')
    frame?.(performance.now() + 16)
    await wrapper.vm.$nextTick()
  }
  return { wrapper, stored, fly }
}

describe('placar do jogo', () => {
  it('um bom pouso pede as iniciais e entra no placar', async () => {
    const { wrapper, stored, fly } = setup()
    await fly()

    const input = wrapper.find<HTMLInputElement>('.game__initials')
    await input.setValue('ab!c9')
    expect(input.element.value).toBe('ABC')

    await wrapper.find('.game__sign').trigger('submit')
    expect(wrapper.find('.game__sign').exists()).toBe(false)
    const first = wrapper.findAll('.board__row .sr-only').map((c) => c.text())
    expect(first.slice(0, 3)).toEqual(['01', 'ABC', '0700'])
    expect(JSON.parse(stored[RANK_KEY]!)[0]).toMatchObject({ initials: 'ABC', points: 700 })
    expect(stored['landing-pilot']).toBe('ABC')
    expect(earned.value).toContain('rank')
    wrapper.unmount()
  })

  it('com o placar cheio de pousos melhores, não pede nada', async () => {
    const full = [1, 2, 3, 4, 5].map((n) => ({ initials: `P${n}`, points: 900, at: n }))
    const { wrapper, fly } = setup({ [RANK_KEY]: JSON.stringify(full) })
    await fly()
    expect(wrapper.find('.game__sign').exists()).toBe(false)
    expect(wrapper.findAll('.board__row')).toHaveLength(5)
    wrapper.unmount()
  })
})
