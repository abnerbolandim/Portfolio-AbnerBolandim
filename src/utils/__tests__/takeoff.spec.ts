import { describe, expect, it } from 'vitest'
import { LAMPS, lampsLitAt } from '../takeoff'

describe('lampsLitAt', () => {
  it('acende as luzes da pista no começo da rolagem, uma depois da outra', () => {
    expect(lampsLitAt(0)).toBe(0)
    expect(lampsLitAt(0.15)).toBe(LAMPS / 2)
    expect(lampsLitAt(0.3)).toBe(LAMPS)
    expect(lampsLitAt(0.9)).toBe(LAMPS)
  })

  it('não sai dos limites', () => {
    expect(lampsLitAt(-1)).toBe(0)
    expect(lampsLitAt(2)).toBe(LAMPS)
  })
})
