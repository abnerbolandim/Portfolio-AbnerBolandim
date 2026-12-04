import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  RANK_KEY,
  addToRanking,
  cleanInitials,
  isRude,
  loadRanking,
  makesRanking,
} from '../ranking'

const entry = (initials: string, points: number, at = points) => ({ initials, points, at })

afterEach(() => vi.unstubAllGlobals())

describe('placar de pousos', () => {
  it('aceita só três letras ou números, em maiúsculas', () => {
    expect(cleanInitials('ab')).toBe('AB')
    expect(cleanInitials('a b!c d')).toBe('ABC')
    expect(cleanInitials('Ção')).toBe('CAO')
  })

  it('guarda só os cinco melhores, e no empate fica quem chegou antes', () => {
    let list = [1, 2, 3, 4, 5].map((n) => entry(`P${n}`, n * 100))
    list = addToRanking(list, entry('NEW', 300, 999))
    expect(list.map((e) => e.initials)).toEqual(['P5', 'P4', 'P3', 'NEW', 'P2'])
  })

  it('só entra no placar quem passa do último', () => {
    const full = [5, 4, 3, 2, 1].map((n) => entry(`P${n}`, n * 100))
    expect(makesRanking(full, 100)).toBe(false)
    expect(makesRanking(full, 101)).toBe(true)
    expect(makesRanking([], 0)).toBe(false)
    expect(makesRanking([], 1)).toBe(true)
  })

  it('recusa palavrões e ofensas, mesmo escritos com números', () => {
    // the list left over must be empty: every one refused
    expect(
      ['fdp', 'Pqp', 'NIG', 'n1g', 'f4g', 'kkk', 'hdp', 'cu', '88', '455'].filter(
        (w) => !isRude(w),
      ),
    ).toEqual([])
    expect(['ABN', 'EDU', 'ZE', 'ANA', 'GAY', 'BOB', 'AB1'].filter(isRude)).toEqual([])
  })

  it('ignora um placar estragado ou mexido à mão', () => {
    const stored: Record<string, string> = {
      [RANK_KEY]: '[{"initials":"<b>x","points":900,"at":1},{"points":"lots"},null]',
    }
    vi.stubGlobal('localStorage', { getItem: (k: string) => stored[k] ?? null })
    expect(loadRanking()).toEqual([entry('BX', 900, 1)])

    stored[RANK_KEY] = 'not json'
    expect(loadRanking()).toEqual([])
  })
})
