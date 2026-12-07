import { existsSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { SMALL_WIDTHS, screenSrcset, smallScreen } from '../screens'
import { projects } from '@/data/projects'

describe('screens', () => {
  it('lista as cópias menores e a original, da menor para a maior', () => {
    expect(screenSrcset('/projetos/koda-landing.webp')).toBe(
      '/projetos/koda-landing-640.webp 640w, /projetos/koda-landing-960.webp 960w, /projetos/koda-landing.webp 1280w',
    )
  })

  it('todo projeto com tela tem todas as cópias na pasta public', () => {
    const images = projects.flatMap((p) => (p.image ? [p.image] : []))
    expect(images.length).toBeGreaterThan(0)
    const files = images.flatMap((image) => [image, ...SMALL_WIDTHS.map((w) => smallScreen(image, w))])
    expect(files.filter((file) => !existsSync(`public${file}`))).toEqual([])
  })
})
