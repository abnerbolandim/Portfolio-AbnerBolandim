import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { secretOpen, tapName } from '../secret'

beforeEach(() => {
  vi.useFakeTimers()
  secretOpen.value = false
})
afterEach(() => vi.useRealTimers())

describe('tapName', () => {
  it('abre o painel secreto com 5 toques rápidos no nome', () => {
    for (let i = 0; i < 4; i++) tapName()
    expect(secretOpen.value).toBe(false)
    tapName()
    expect(secretOpen.value).toBe(true)
  })

  it('não abre com toques espaçados, como quem só volta para o início', () => {
    for (let i = 0; i < 5; i++) {
      tapName()
      vi.advanceTimersByTime(800)
    }
    expect(secretOpen.value).toBe(false)
  })
})
