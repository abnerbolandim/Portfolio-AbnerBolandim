import { afterEach, describe, expect, it, vi } from 'vitest'
import { askTilt, readTilt, startTilt, stopTilt, tilt, tiltAsk } from '../tilt'

afterEach(() => {
  stopTilt()
  tiltAsk.value = false
  vi.unstubAllGlobals()
})

describe('tilt', () => {
  it('o jeito que a pessoa segura o celular conta como reto', () => {
    readTilt(50, 5)
    expect(tilt.value).toEqual({ x: 0, y: 0 })
  })

  it('inclinar para o lado mexe, sem passar do limite', () => {
    readTilt(50, 0)
    readTilt(50, 10)
    expect(tilt.value!.x).toBeGreaterThan(0.4)
    readTilt(50, 90)
    expect(tilt.value!.x).toBe(1)
  })

  it('no Android começa sozinho com o giroscópio', () => {
    vi.stubGlobal('DeviceOrientationEvent', class {})
    const spy = vi.spyOn(window, 'addEventListener')
    startTilt()
    expect(spy).toHaveBeenCalledWith('deviceorientation', expect.any(Function))
    expect(tiltAsk.value).toBe(false)
    spy.mockRestore()
  })

  it('no iPhone mostra o botão e pede a permissão ao toque', async () => {
    const requestPermission = vi.fn<() => Promise<'granted' | 'denied'>>(() =>
      Promise.resolve('granted'),
    )
    vi.stubGlobal('DeviceOrientationEvent', Object.assign(class {}, { requestPermission }))
    startTilt()
    expect(tiltAsk.value).toBe(true)

    await askTilt()
    expect(requestPermission).toHaveBeenCalled()
    expect(tiltAsk.value).toBe(false)
  })

  it('no Chrome do Android, o botão some assim que o giroscópio responde', () => {
    vi.stubGlobal(
      'DeviceOrientationEvent',
      Object.assign(class {}, { requestPermission: () => Promise.resolve('granted') }),
    )
    startTilt()
    expect(tiltAsk.value).toBe(true)
    window.dispatchEvent(Object.assign(new Event('deviceorientation'), { beta: 40, gamma: 2 }))
    expect(tiltAsk.value).toBe(false)
    expect(tilt.value).toEqual({ x: 0, y: 0 })
  })

  it('quem pediu menos movimento não tem inclinação', () => {
    vi.stubGlobal('DeviceOrientationEvent', class {})
    vi.stubGlobal('matchMedia', () => ({ matches: true }))
    const spy = vi.spyOn(window, 'addEventListener')
    startTilt()
    expect(spy).not.toHaveBeenCalledWith('deviceorientation', expect.any(Function))
    spy.mockRestore()
  })
})
