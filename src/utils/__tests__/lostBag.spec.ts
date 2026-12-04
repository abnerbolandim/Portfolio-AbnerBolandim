import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { BAG, emptyAreas, hideout, pick } from '../lostBag'

const store = new Map<string, string>()
beforeEach(() => {
  store.clear()
  vi.stubGlobal('sessionStorage', {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => store.set(k, v),
  })
})
afterEach(() => vi.unstubAllGlobals())

describe('hideout', () => {
  it('sorteia uma página e um ponto, e mantém o mesmo durante a visita', () => {
    const spot = hideout(() => 0.99)
    expect(spot).toEqual({ page: 'about', seed: [0.99, 0.99, 0.99] })
    expect(hideout(() => 0)).toEqual(spot)
  })

  it('ignora um esconderijo salvo que não faz sentido', () => {
    store.set('lost-bag', JSON.stringify({ page: 'admin', seed: [0.5, 0.5, 0.5] }))
    expect(hideout(() => 0)).toEqual({ page: 'home', seed: [0, 0, 0] })
  })
})

// a desktop page: content 192–1248 between the header (ends at 70) and the footer (starts at 1000)
const page = { top: 70, bottom: 1000, left: 0, right: 1440 }
const content = { top: 70, bottom: 1000, left: 192, right: 1248 }
const blocks = [
  { top: 120, bottom: 500, left: 192, right: 1248 },
  { top: 600, bottom: 900, left: 192, right: 1248 },
]
const overlaps = (spot: { left: number; top: number }, b: typeof page) =>
  spot.left < b.right &&
  spot.left + BAG.width > b.left &&
  spot.top < b.bottom &&
  spot.top + BAG.height > b.top

describe('emptyAreas', () => {
  it('acha as margens dos lados e os vãos entre os blocos', () => {
    const areas = emptyAreas(page, content, blocks)
    // two margins, the gap between the blocks and the one below; above them it is too tight
    expect(areas).toHaveLength(4)
  })

  it('a mala nunca cai em cima de um bloco, seja qual for o sorteio', () => {
    const areas = emptyAreas(page, content, blocks)
    for (const which of [0, 0.2, 0.4, 0.6, 0.8, 0.99])
      for (const x of [0, 0.5, 0.99])
        for (const y of [0, 0.5, 0.99]) {
          const spot = pick(areas, [which, x, y])!
          expect(blocks.filter((b) => overlaps(spot, b))).toEqual([])
          expect(spot.top).toBeGreaterThanOrEqual(page.top)
          expect(spot.top + BAG.height).toBeLessThanOrEqual(page.bottom)
        }
  })

  it('no celular, sem margens, sobram só os vãos que cabem a mala', () => {
    const phone = { top: 70, bottom: 1000, left: 0, right: 390 }
    const inner = { ...phone, left: 20, right: 370 }
    const tight = [
      { top: 120, bottom: 500, left: 20, right: 370 },
      { top: 530, bottom: 960, left: 20, right: 370 },
    ]
    expect(emptyAreas(phone, inner, tight)).toEqual([])
  })
})
