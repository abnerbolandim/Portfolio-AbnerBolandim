import { describe, expect, it } from 'vitest'
import type { Project } from '@/types/project'
import { MAX_LEAN, lean, onBelt, scrollToShow, tagCode } from '../belt'

const project = (slug: string, image?: string) => ({ slug, image }) as Project

describe('belt', () => {
  it('only puts projects with a screenshot on the belt', () => {
    const list = onBelt([project('a', '/a.webp'), project('b'), project('c', '/c.webp')])
    expect(list.map((p) => p.slug)).toEqual(['a', 'c'])
  })

  it('prints a baggage tag code from the slug and position', () => {
    expect(tagCode(project('koda-landing'), 0)).toBe('KOD 01')
    expect(tagCode(project('mata-mosquito'), 11)).toBe('MAT 12')
  })

  it('leans the bags against the motion and never past the limit', () => {
    expect(lean(0)).toBeCloseTo(0)
    expect(lean(600)).toBe(-2)
    expect(lean(-600)).toBe(2)
    expect(lean(99999)).toBe(-MAX_LEAN)
    expect(lean(-99999)).toBe(MAX_LEAN)
  })

  it('finds the scroll that brings a card to the middle of the window', () => {
    const range = { start: 1000, end: 3000 }
    expect(scrollToShow(range, 2000, { left: 1300, width: 200 }, 800)).toBe(2000)
    expect(scrollToShow(range, 2000, { left: 0, width: 200 }, 800)).toBe(1000)
    expect(scrollToShow(range, 2000, { left: 5000, width: 200 }, 800)).toBe(3000)
    expect(scrollToShow(range, 0, { left: 500, width: 200 }, 800)).toBe(1000)
  })
})
