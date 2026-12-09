import { describe, expect, it } from 'vitest'
import { today, welcome } from '../frequent'
import type { Activity } from '../activity'
import { projects } from '@/data/projects'

// five days from 2026-12-01
const activity: Activity = { user: 'x', updated: '2026-12-05', from: '2026-12-01', counts: [1, 2, 3, 4, 5] }
const all = projects.map((p) => p.slug)

describe('frequent', () => {
  it('usa o dia do relógio do visitante, não o de Greenwich', () => {
    expect(today(new Date(2026, 11, 9, 23, 30))).toBe('2026-12-09')
  })

  it('não diz nada na primeira visita nem numa segunda no mesmo dia', () => {
    expect(welcome(undefined, '2026-12-09', projects, activity)).toBeUndefined()
    expect(welcome({ last: '2026-12-09', seen: all }, '2026-12-09', projects, activity)).toBeUndefined()
  })

  it('conta só as contribuições depois da última visita', () => {
    const news = welcome({ last: '2026-12-03', seen: all }, '2026-12-09', projects, activity)
    expect(news).toEqual({ since: '2026-12-03', fresh: [], contributions: 9 })
  })

  it('aponta os projetos que o visitante ainda não tinha visto', () => {
    const seen = all.filter((s) => s !== 'koda-landing')
    const news = welcome({ last: '2026-12-01', seen }, '2026-12-09', projects, activity)
    expect(news?.fresh.map((p) => p.slug)).toEqual(['koda-landing'])
  })
})
