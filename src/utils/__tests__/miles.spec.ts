import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  FEATS,
  TIERS,
  arrivals,
  earn,
  earned,
  miles,
  nextTier,
  resetMiles,
  tier,
  type Feat,
} from '../miles'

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
    for (const feat of [
      'departures',
      'projects',
      'project',
      'journey',
      'contact',
      'cv',
      'checkin',
      'seat',
    ] as const)
      earn(feat)
    expect(tier.value).toBe('silver')
    expect(arrivals.value[arrivals.value.length - 1]?.upgrade).toBe('silver')
    expect(nextTier.value?.name).toBe('gold')

    for (const feat of Object.keys(FEATS) as Feat[]) earn(feat)
    expect(tier.value).toBe('gold')
    expect(nextTier.value).toBeUndefined()
  })

  // the quick tour (every page, contact, CV and check-in) used to be enough for gold
  it('o passeio rápido não basta para o Ouro', () => {
    for (const feat of [
      'departures',
      'projects',
      'project',
      'journey',
      'contact',
      'cv',
      'checkin',
      'seat',
      'pass',
    ] as const)
      earn(feat)
    expect(tier.value).toBe('silver')
  })

  it('o Ouro pede quase toda a lista, ou um segredo achado no caminho', () => {
    const total = Object.values(FEATS).reduce((a, b) => a + b, 0)
    const hidden: Feat[] = ['secret', 'game', 'lost', 'frequent']
    const listed = total - hidden.reduce((sum, f) => sum + FEATS[f], 0)
    const gold = TIERS[2].from
    expect(gold / total).toBeGreaterThan(0.6)
    // reachable without secrets, but only by doing nearly everything on the list
    expect(listed).toBeGreaterThanOrEqual(gold)
    expect(listed - gold).toBeLessThan(300)
  })

  it('guarda as milhas no navegador', () => {
    earn('cv')
    expect(JSON.parse(localStorage.getItem('miles')!)).toEqual(['cv'])
  })
})
