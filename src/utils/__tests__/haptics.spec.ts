import { afterEach, describe, expect, it, vi } from 'vitest'
import { PING, TAP, buzz } from '../haptics'

const vibrate = vi.fn<(pattern: number | number[]) => boolean>(() => true)

function device(touch: boolean) {
  vi.stubGlobal('matchMedia', () => ({ matches: touch }))
  Object.defineProperty(navigator, 'vibrate', { configurable: true, value: vibrate })
}

afterEach(() => {
  vibrate.mockClear()
  vi.unstubAllGlobals()
})

describe('buzz', () => {
  it('vibra no celular', () => {
    device(true)
    buzz(TAP)
    expect(vibrate).toHaveBeenCalledWith(TAP)
  })

  it('não vibra no computador', () => {
    device(false)
    buzz(PING)
    expect(vibrate).not.toHaveBeenCalled()
  })

  it('antes do primeiro toque na página, não vibra', () => {
    device(true)
    Object.defineProperty(navigator, 'userActivation', {
      configurable: true,
      value: { hasBeenActive: false },
    })
    buzz(PING)
    expect(vibrate).not.toHaveBeenCalled()
    Object.defineProperty(navigator, 'userActivation', { configurable: true, value: undefined })
  })

  it('num aparelho sem vibração, passa em silêncio', () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true }))
    Object.defineProperty(navigator, 'vibrate', { configurable: true, value: undefined })
    expect(() => buzz(TAP)).not.toThrow()
  })
})
