import { afterEach, describe, expect, it, vi } from 'vitest'
import { MAX_PULL, REACH, pull, startMagnets } from '../magnet'

const box = { left: 100, top: 100, width: 200, height: 50 }

afterEach(() => {
  vi.unstubAllGlobals()
  document.body.innerHTML = ''
})

describe('pull', () => {
  it('não mexe a placa com o mouse longe', () => {
    expect(pull(box, 100 + 200 + REACH + 5, 125)).toEqual([0, 0])
  })

  it('puxa a placa na direção do mouse que chega perto', () => {
    const [x, y] = pull(box, 320, 140)
    expect(x).toBeGreaterThan(0)
    expect(y).toBeGreaterThan(0)
  })

  it('nunca passa do limite, nem com o mouse no canto', () => {
    const [x, y] = pull({ left: 0, top: 0, width: 600, height: 300 }, 600, 300)
    expect(Math.abs(x)).toBeLessThanOrEqual(MAX_PULL)
    expect(Math.abs(y)).toBeLessThanOrEqual(MAX_PULL)
  })
})

describe('startMagnets', () => {
  it('move a placa perto do mouse e solta quando ele vai embora', () => {
    vi.stubGlobal('requestAnimationFrame', (run: FrameRequestCallback) => (run(0), 0))
    document.body.innerHTML = '<a class="sign">Ver projetos</a>'
    const sign = document.querySelector<HTMLElement>('.sign')!
    sign.getBoundingClientRect = () => ({ ...box }) as DOMRect
    const stop = startMagnets()

    window.dispatchEvent(
      Object.assign(new MouseEvent('pointermove', { clientX: 320, clientY: 140 }), {
        pointerType: 'mouse',
      }),
    )
    expect(sign.style.translate).not.toBe('')

    window.dispatchEvent(
      Object.assign(new MouseEvent('pointermove', { clientX: 900, clientY: 900 }), {
        pointerType: 'mouse',
      }),
    )
    expect(sign.style.translate).toBe('')
    stop()
  })

  it('só a placa mais perto se mexe, para duas vizinhas não se encostarem', () => {
    vi.stubGlobal('requestAnimationFrame', (run: FrameRequestCallback) => (run(0), 0))
    document.body.innerHTML = '<a class="sign">Ver projetos</a><a class="sign">Contato</a>'
    const [first, second] = [...document.querySelectorAll<HTMLElement>('.sign')]
    first!.getBoundingClientRect = () => ({ ...box }) as DOMRect
    second!.getBoundingClientRect = () => ({ ...box, left: 312 }) as DOMRect
    const stop = startMagnets()
    window.dispatchEvent(
      Object.assign(new MouseEvent('pointermove', { clientX: 290, clientY: 170 }), {
        pointerType: 'mouse',
      }),
    )
    expect(first!.style.translate).not.toBe('')
    expect(second!.style.translate).toBe('')
    stop()
  })

  it('o toque não puxa nada', () => {
    vi.stubGlobal('requestAnimationFrame', (run: FrameRequestCallback) => (run(0), 0))
    document.body.innerHTML = '<a class="sign">Contato</a>'
    const sign = document.querySelector<HTMLElement>('.sign')!
    sign.getBoundingClientRect = () => ({ ...box }) as DOMRect
    const stop = startMagnets()
    window.dispatchEvent(
      Object.assign(new MouseEvent('pointermove', { clientX: 200, clientY: 125 }), {
        pointerType: 'touch',
      }),
    )
    expect(sign.style.translate).toBe('')
    stop()
  })
})
