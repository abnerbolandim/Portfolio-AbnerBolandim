import { describe, expect, it } from 'vitest'
import { GROUND, RUNWAY, outcome, score, step, takeOff, type Outcome, type Plane } from '../landing'

const DT = 1 / 60

function fly(pilot: (plane: Plane) => boolean) {
  let plane = takeOff()
  let result: Outcome | undefined
  for (let i = 0; i < 60 * 20 && !result; i++) {
    plane = step(plane, DT, pilot(plane))
    result = outcome(plane)
  }
  return { plane, result }
}

describe('jogo do pouso', () => {
  it('sem segurar nada, o avião cai antes da pista', () => {
    expect(fly(() => false).result).toBe('short')
  })

  it('segurando o tempo todo, passa da pista', () => {
    expect(fly(() => true).result).toBe('long')
  })

  it('um piloto com calma consegue pousar e pontuar bem', () => {
    const { plane, result } = fly((p) => {
      const left = Math.max(0.2, (RUNWAY.aim - p.x) / 95)
      const height = GROUND - p.y
      const wanted = height < 30 ? 15 : height / left
      return p.vy > wanted
    })
    expect(result).toBe('landed')
    expect(score(plane)).toBeGreaterThan(500)
  })

  it('descer rápido demais na pista é pouso duro', () => {
    const plane = { x: 450, y: GROUND, vy: 80 }
    expect(outcome(plane)).toBe('hard')
  })
})
