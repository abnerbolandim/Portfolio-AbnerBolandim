import { describe, expect, it } from 'vitest'
import { skyAt } from '../sky'

describe('skyAt', () => {
  it('segue o relógio de quem visita', () => {
    expect(skyAt(5)).toBe('dawn')
    expect(skyAt(6)).toBe('dawn')
    expect(skyAt(7)).toBe('day')
    expect(skyAt(16)).toBe('day')
    expect(skyAt(17)).toBe('dusk')
    expect(skyAt(19)).toBe('dusk')
    expect(skyAt(20)).toBe('night')
    expect(skyAt(0)).toBe('night')
    expect(skyAt(4)).toBe('night')
  })
})
