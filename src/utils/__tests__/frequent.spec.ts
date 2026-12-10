import { describe, expect, it } from 'vitest'
import { FEATS, type Feat } from '../miles'
import { FEAT_ROUTES, today, welcome, trip } from '../frequent'
import type { Activity } from '../activity'
import { projects } from '@/data/projects'

// five days from 2026-12-01
const activity: Activity = {
  user: 'x',
  updated: '2026-12-05',
  from: '2026-12-01',
  counts: [1, 2, 3, 4, 5],
}
const all = projects.map((p) => p.slug)

describe('frequent', () => {
  it('usa o dia do relógio do visitante, não o de Greenwich', () => {
    expect(today(new Date(2026, 11, 9, 23, 30))).toBe('2026-12-09')
  })

  it('não diz nada na primeira visita nem numa segunda no mesmo dia', () => {
    expect(welcome(undefined, '2026-12-09', projects, activity)).toBeUndefined()
    expect(
      welcome({ last: '2026-12-09', seen: all }, '2026-12-09', projects, activity),
    ).toBeUndefined()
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

describe('resumo da viagem', () => {
  it('conta o que foi achado e sugere as conquistas que valem mais', () => {
    const r = trip(['departures', 'projects'])
    expect(r.found).toBe(2)
    expect(r.total).toBe(Object.keys(FEATS).length)
    // a hidden find is worth more, but one with a page to go to comes first
    expect(r.next).toEqual(['contact', 'cv'])
  })

  it('nunca entrega o segredo', () => {
    const all = (Object.keys(FEATS) as Feat[]).filter((f) => f !== 'secret')
    expect(trip(all).next).toEqual([])
    expect(trip(all.slice(1)).next).not.toContain('secret')
  })
})

describe('resumo da viagem, sem lugar para ir', () => {
  it('quando tudo que tem página foi achado, sugere o resto mesmo sem link', () => {
    const withPage = Object.keys(FEAT_ROUTES) as Feat[]
    expect(trip(withPage).next).toEqual(['lost', 'tower'])
  })
})
