import { describe, expect, it } from 'vitest'
import { DOWN, UP, aim, camNumber, headingInView, sweep } from '../cam'

describe('aim', () => {
  it('aponta para o mouse', () => {
    expect(aim(100, 0)).toBe(0)
    expect(aim(100, 100)).toBeCloseTo(45)
    expect(aim(100, -20)).toBeCloseTo(-11.31, 1)
  })

  it('não vira para cima demais nem para dentro da parede', () => {
    expect(aim(10, -200)).toBe(UP)
    expect(aim(0, 300)).toBe(DOWN)
    expect(aim(-50, 5)).toBe(DOWN)
    expect(aim(-50, -5)).toBe(UP)
  })
})

describe('sweep', () => {
  it('varre a sala dentro dos limites', () => {
    for (let ms = 0; ms < 30_000; ms += 250) {
      expect(sweep(ms)).toBeGreaterThanOrEqual(UP)
      expect(sweep(ms)).toBeLessThanOrEqual(DOWN)
    }
  })
})

describe('headingInView', () => {
  it('pega o último título que já subiu na tela', () => {
    expect(headingInView([500, 900], 800)).toBe(-1)
    expect(headingInView([300, 900], 800)).toBe(0)
    expect(headingInView([-400, 200, 900], 800)).toBe(1)
  })
})

describe('camNumber', () => {
  it('o topo é a CAM 01 e cada seção é a próxima', () => {
    expect(camNumber(-1)).toBe('01')
    expect(camNumber(0)).toBe('02')
    expect(camNumber(9)).toBe('11')
  })
})
