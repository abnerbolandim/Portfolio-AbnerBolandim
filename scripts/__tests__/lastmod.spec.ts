import { describe, expect, it } from 'vitest'
import { lastChange, newest, pageDates, type Git } from '../lastmod'

// a pretend git: answers log with the hash/date set for the first path it sees
function fakeGit(log: Record<string, string>, shallow = false): Git {
  return (args) => {
    if (args[0] === 'rev-parse' && args[1] === '--is-shallow-repository') return String(shallow)
    if (args[0] === 'rev-parse') return 'no-such-file'
    if (args[0] === 'fetch') throw new Error('offline')
    const key = Object.keys(log).find((k) => args.some((a) => a.includes(k)))
    return key ? log[key]! : ''
  }
}

describe('lastmod', () => {
  it('pega a data mais nova', () => {
    expect(newest(['2026-01-02', undefined, '2026-11-30', '2025-12-31'])).toBe('2026-11-30')
    expect(newest([undefined])).toBeUndefined()
  })

  it('usa a data do último commit que mexeu nos arquivos', () => {
    const git = fakeGit({ 'HomeView.vue': 'abc 2026-12-09\n' })
    expect(lastChange(['--', 'src/views/HomeView.vue'], git, new Set())).toBe('2026-12-09')
  })

  it('não inventa data num clone raso nem sem git', () => {
    const git = fakeGit({ 'HomeView.vue': 'cut 2026-12-09' })
    expect(lastChange(['--', 'src/views/HomeView.vue'], git, new Set(['cut']))).toBeUndefined()
    const broken: Git = () => {
      throw new Error('git not found')
    }
    expect(lastChange(['--', 'x'], broken, new Set())).toBeUndefined()
  })

  it('a página do projeto usa só o bloco dele', () => {
    const git = fakeGit({
      "slug: 'koda-landing'": 'a1 2026-07-10',
      "slug: 'kanban-js'": 'b2 2025-03-01',
      'HomeView.vue': 'c3 2026-12-09',
    })
    const dates = pageDates(['koda-landing', 'kanban-js'], git)
    expect(dates['/']).toBe('2026-12-09')
    expect(dates['/projetos/kanban-js']).toBe('2025-03-01')
    expect(dates['/projetos/koda-landing']).toBe('2026-07-10')
  })
})
