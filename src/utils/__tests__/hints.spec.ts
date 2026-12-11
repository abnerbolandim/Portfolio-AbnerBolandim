import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { doneHint, hintsDone } from '../hints'

beforeEach(() => {
  const store = new Map<string, string>()
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => store.set(k, v),
  })
  hintsDone.value = []
})
afterEach(() => vi.unstubAllGlobals())

describe('hints', () => {
  it('aposenta a dica depois que a pessoa usa, e lembra na próxima visita', () => {
    doneHint('swipe')
    doneHint('swipe')
    expect(hintsDone.value).toEqual(['swipe'])
    expect(JSON.parse(localStorage.getItem('hints')!)).toEqual(['swipe'])
  })
})
