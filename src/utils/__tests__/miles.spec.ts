import { beforeEach, describe, expect, it, vi } from 'vitest'
import { arrivals, earn, earned, miles, nextTier, resetMiles, tier } from '../miles'

beforeEach(() => {
  const store = new Map<string, string>()
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => store.set(k, v),
    removeItem: (k: string) => store.delete(k),
  })
  resetMiles()
})

describe('milhas', () => {
  it('soma cada conquista uma vez só', () => {
    earn('departures')
    earn('departures')
    earn('xray')
    expect(earned.value).toEqual(['departures', 'xray'])
    expect(miles.value).toBe(250)
    expect(arrivals.value).toHaveLength(2)
  })

  it('sobe de Bronze para Prata e Ouro, e avisa na subida', () => {
    expect(tier.value).toBe('bronze')
    earn('secret')
    earn('contact')
    earn('departures')
    expect(tier.value).toBe('silver')
    expect(arrivals.value[arrivals.value.length - 1]?.upgrade).toBe('silver')
    expect(nextTier.value?.name).toBe('gold')

    for (const feat of ['projects', 'project', 'journey', 'xray', 'cv'] as const) earn(feat)
    expect(tier.value).toBe('gold')
    expect(nextTier.value).toBeUndefined()
  })

  it('guarda as milhas no navegador', () => {
    earn('cv')
    expect(JSON.parse(localStorage.getItem('miles')!)).toEqual(['cv'])
  })
})
