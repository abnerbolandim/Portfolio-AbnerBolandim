import { beforeEach, describe, expect, it, vi } from 'vitest'
import { FEATS, earn, miles, resetMiles, tier, type Feat } from '../miles'
import {
  ITEMS,
  type Item,
  balance,
  bought,
  buy,
  canBuy,
  equipped,
  resetShop,
  spent,
  toggle,
  wearing,
} from '../shop'

let store: Map<string, string>
beforeEach(() => {
  store = new Map()
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => store.set(k, v),
    removeItem: (k: string) => store.delete(k),
  })
  resetMiles()
  resetShop()
})

const earnAll = (...feats: Feat[]) => feats.forEach((f) => earn(f))

describe('free shop', () => {
  it('não vende sem saldo', () => {
    earn('departures')
    expect(canBuy('clack')).toBe(false)
    expect(buy('clack')).toBe(false)
    expect(bought.value).toEqual([])
  })

  it('compra, já liga o item e desconta do saldo, mas não da categoria', () => {
    earnAll('contact', 'cv', 'xray', 'departures', 'projects', 'project', 'journey', 'night')
    expect(miles.value).toBe(1050)
    expect(tier.value).toBe('silver')

    expect(buy('green')).toBe(true)
    expect(wearing('green')).toBe(true)
    expect(spent.value).toBe(400)
    expect(balance.value).toBe(650)
    expect(miles.value).toBe(1050)
    expect(tier.value).toBe('silver')
    expect(document.documentElement.getAttribute('data-shop')).toBe('green')
  })

  it('não compra o mesmo item duas vezes', () => {
    earnAll('contact', 'cv', 'xray', 'departures', 'projects')
    buy('sticker')
    expect(buy('sticker')).toBe(false)
    expect(spent.value).toBe(300)
  })

  it('liga e desliga o que já foi comprado, e guarda a escolha', () => {
    earnAll('contact', 'cv', 'xray', 'departures', 'projects')
    buy('green')
    toggle('green')
    expect(wearing('green')).toBe(false)
    expect(document.documentElement.hasAttribute('data-shop')).toBe(false)
    expect(JSON.parse(store.get('shop')!)).toEqual({ bought: ['green'], on: [] })
    toggle('green')
    expect(equipped.value).toEqual(['green'])
  })

  it('uma cor de luz por vez: ligar a azul apaga a verde', () => {
    earnAll(
      'contact',
      'cv',
      'xray',
      'departures',
      'projects',
      'project',
      'journey',
      'night',
      'sound',
    )
    buy('green')
    buy('blue')
    expect(equipped.value).toEqual(['blue'])
    toggle('green')
    expect(equipped.value).toEqual(['green'])
    expect(document.documentElement.getAttribute('data-shop')).toBe('green')
  })

  it('só marca na página o que muda a página', () => {
    earnAll(
      'contact',
      'cv',
      'xray',
      'departures',
      'projects',
      'project',
      'journey',
      'night',
      'sound',
    )
    buy('captain')
    buy('gold')
    expect(document.documentElement.getAttribute('data-shop')).toBe('gold')
  })

  it('a loja inteira cabe nas milhas que dá para ganhar, e comprar tudo não tira o Ouro', () => {
    const all = Object.values(FEATS).reduce((sum, n) => sum + n, 0)
    const shop = Object.values(ITEMS).reduce((sum, n) => sum + n, 0)
    expect(shop).toBeLessThanOrEqual(all)

    earnAll(...(Object.keys(FEATS) as Feat[]))
    expect(tier.value).toBe('gold')
    for (const item of Object.keys(ITEMS) as Item[]) expect(buy(item)).toBe(true)
    expect(balance.value).toBe(all - shop)
    expect(tier.value).toBe('gold')
  })

  it('não liga o que não foi comprado', () => {
    toggle('clack')
    expect(wearing('clack')).toBe(false)
  })
})

describe('free shop guardado', () => {
  it('ignora lixo e itens ligados que não foram comprados', async () => {
    store.set('shop', JSON.stringify({ bought: ['clack', 'jetpack'], on: ['clack', 'green'] }))
    vi.resetModules()
    const fresh = await import('../shop')
    expect(fresh.bought.value).toEqual(['clack'])
    expect(fresh.equipped.value).toEqual(['clack'])
  })

  it('sobrevive a um registro quebrado', async () => {
    store.set('shop', '{oops')
    vi.resetModules()
    const fresh = await import('../shop')
    expect(fresh.bought.value).toEqual([])
  })
})
