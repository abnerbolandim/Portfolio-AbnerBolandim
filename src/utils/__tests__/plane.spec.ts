import { describe, expect, it } from 'vitest'
import { TRAIL_MS, fly, fresh, type Flight } from '../plane'

const parked: Flight = { x: 0, y: 0, heading: 0, speed: 0 }

describe('avião do mouse', () => {
  it('chega no ponteiro aos poucos, sem passar dele', () => {
    let plane = parked
    const target = { x: 300, y: 0 }
    plane = fly(plane, target, 16)
    expect(plane.x).toBeGreaterThan(0)
    expect(plane.x).toBeLessThan(300)
    for (let i = 0; i < 200; i++) plane = fly(plane, target, 16)
    expect(plane.x).toBeCloseTo(300, 0)
    expect(plane.x).toBeLessThanOrEqual(300)
  })

  it('anda o mesmo tanto em 60 ou 120 quadros por segundo', () => {
    let slow = parked
    let quick = parked
    const target = { x: 300, y: 200 }
    for (let i = 0; i < 30; i++) slow = fly(slow, target, 1000 / 60)
    for (let i = 0; i < 60; i++) quick = fly(quick, target, 1000 / 120)
    expect(quick.x).toBeCloseTo(slow.x, 0)
    expect(quick.y).toBeCloseTo(slow.y, 0)
  })

  it('vira o nariz para onde está indo, pelo lado mais curto', () => {
    let plane: Flight = { ...parked, heading: 0 }
    for (let i = 0; i < 60; i++) plane = fly(plane, { x: 0, y: 500 }, 16)
    // heading down the screen is +90 degrees
    expect(plane.heading).toBeCloseTo(Math.PI / 2, 1)
  })

  it('parado, mantém o nariz onde estava', () => {
    const plane = fly({ ...parked, heading: 1 }, { x: 0.1, y: 0 }, 16)
    expect(plane.heading).toBe(1)
  })

  it('a fumaça some depois de um tempo', () => {
    const trail = [
      { x: 0, y: 0, at: 0 },
      { x: 1, y: 0, at: 500 },
    ]
    expect(fresh(trail, 600)).toHaveLength(2)
    expect(fresh(trail, TRAIL_MS + 10)).toHaveLength(1)
    expect(fresh(trail, TRAIL_MS + 600)).toHaveLength(0)
  })
})
