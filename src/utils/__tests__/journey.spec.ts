import { describe, expect, it } from 'vitest'
import {
  TURN,
  altitude,
  approach,
  filled,
  headingAt,
  holding,
  onOrbit,
  route,
  smooth,
  trail,
  turnToward,
  xAt,
} from '../journey'

const lanes = { left: 50, right: 950 }
const sections = [
  { top: 1000, bottom: 1600 },
  { top: 1700, bottom: 2400 },
  { top: 2500, bottom: 2900 },
]
const points = route(sections, lanes, 860, 3200)

describe('route', () => {
  it('desce pela direita, cruza nos vãos e alterna de lado a cada seção', () => {
    expect(xAt(points, 860)).toBe(950)
    expect(xAt(points, 1300)).toBe(950)
    expect(xAt(points, 2000)).toBe(50)
    expect(xAt(points, 2700)).toBe(950)
    expect(xAt(points, 3200)).toBe(950)
  })

  it('faz a curva no vão entre duas seções, passando pelo meio da tela', () => {
    const middle = (1600 - TURN + 1700 + TURN) / 2
    expect(xAt(points, middle)).toBeCloseTo(500, 0)
  })

  it('ignora seções curtas demais para caber uma curva', () => {
    const tight = route([{ top: 1000, bottom: 1050 }], lanes, 900, 1500)
    for (let i = 1; i < tight.length; i++) expect(tight[i]!.y).toBeGreaterThan(tight[i - 1]!.y)
  })
})

describe('headingAt', () => {
  it('aponta para baixo na descida e para cima quando a página volta', () => {
    expect(headingAt(points, 1300)).toBeCloseTo(90)
    expect(headingAt(points, 1300, true)).toBeCloseTo(-90)
  })

  it('vira de lado no meio da travessia', () => {
    const middle = (1600 - TURN + 1700 + TURN) / 2
    expect(Math.abs(headingAt(points, middle))).toBeGreaterThan(150)
  })
})

describe('altitude', () => {
  it('sobe depois da decolagem, cruza no alto e desce para o pouso', () => {
    expect(altitude(860, 860, 3200)).toBe(0)
    expect(altitude(2000, 860, 3200)).toBe(1)
    expect(altitude(3200, 860, 3200)).toBe(0)
  })
})

describe('trail', () => {
  it('desenha a rota inteira, do começo ao fim', () => {
    const d = trail(points)
    expect(d.startsWith('M950.0 860.0')).toBe(true)
    expect(d.endsWith('L950.0 3200.0')).toBe(true)
  })

  it('fills the route line down to the plane and no further', () => {
    expect(filled(600, 400, 500)).toBe(0)
    expect(filled(600, 400, 800)).toBe(0.5)
    expect(filled(600, 400, 2000)).toBe(1)
    expect(filled(600, 0, 500)).toBe(0)
    expect(filled(600, 0, 700)).toBe(1)
  })

  it('glides toward the target without overshooting', () => {
    expect(approach(0, 100, 0, 0.1)).toBe(0)
    const half = approach(0, 100, 0.1 * Math.LN2, 0.1)
    expect(half).toBeCloseTo(50)
    expect(approach(0, 100, 5, 0.1)).toBeCloseTo(100)
  })

  it('turns the short way round', () => {
    expect(turnToward(350, 10, 10, 0.1)).toBeCloseTo(370)
    expect(turnToward(10, 350, 10, 0.1)).toBeCloseTo(-10)
  })

  it('starts the holding pattern right where the plane is, facing the same way', () => {
    for (const [x, heading] of [
      [96, 90],
      [1344, 90],
      [96, 270],
      [700, 30],
    ] as const) {
      const orbit = holding(x, 500, heading, 1440)
      const spot = onOrbit(orbit)
      expect(spot.x).toBeCloseTo(x)
      expect(spot.y).toBeCloseTo(500)
      const gap = ((((spot.heading - heading) % 360) + 540) % 360) - 180
      expect(Math.abs(gap)).toBeLessThan(0.001)
    }
  })

  it('holds on the outside of the page when there is room', () => {
    expect(holding(96, 500, 90, 1440).cx).toBeLessThan(96)
    expect(holding(1344, 500, 90, 1440).cx).toBeGreaterThan(1344)
    expect(holding(10, 500, 90, 390).cx).toBeGreaterThan(10)
  })

  it('eases in and out between 0 and 1', () => {
    expect(smooth(-1)).toBe(0)
    expect(smooth(0.5)).toBe(0.5)
    expect(smooth(2)).toBe(1)
  })
})
