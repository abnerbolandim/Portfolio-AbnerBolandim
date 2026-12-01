import { beforeEach, describe, expect, it } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { useProjectsStore } from '../projects'

describe('useProjectsStore', () => {
  beforeEach(() => setActivePinia(createPinia()))

  it('retorna todos os projetos quando o filtro é "all"', () => {
    const store = useProjectsStore()
    expect(store.filteredProjects).toHaveLength(store.projects.length)
  })

  it('filtra projetos por categoria', () => {
    const store = useProjectsStore()
    store.setCategory('python')
    expect(store.filteredProjects.every((p) => p.category === 'python')).toBe(true)
  })

  it('encontra projeto pelo slug', () => {
    const store = useProjectsStore()
    const first = store.projects[0]!
    expect(store.getBySlug(first.slug)).toEqual(first)
    expect(store.getBySlug('inexistente')).toBeUndefined()
  })
})
