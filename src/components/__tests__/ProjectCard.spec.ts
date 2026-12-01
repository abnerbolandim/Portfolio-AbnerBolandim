import { describe, expect, it } from 'vitest'
import { mount, RouterLinkStub } from '@vue/test-utils'
import ProjectCard from '../projects/ProjectCard.vue'
import type { Project } from '@/types/project'

const project: Project = {
  slug: 'teste',
  title: 'Projeto Teste',
  summary: 'Resumo do teste',
  description: 'Descrição',
  category: 'web',
  context: 'estudo',
  technologies: ['React', 'Vite'],
  status: 'concluido',
  startedAt: '2024-01',
  repositoryUrl: 'https://github.com/exemplo/teste',
}

const mountCard = (overrides: Partial<Project> = {}) =>
  mount(ProjectCard, {
    props: { project: { ...project, ...overrides } },
    global: { stubs: { RouterLink: RouterLinkStub } },
  })

describe('ProjectCard', () => {
  it('renderiza título, resumo, categoria e tecnologias', () => {
    const wrapper = mountCard()

    expect(wrapper.text()).toContain('Projeto Teste')
    expect(wrapper.text()).toContain('Resumo do teste')
    expect(wrapper.text()).toContain('React')
    expect(wrapper.text()).toContain('Vite')
    expect(wrapper.find('a[href="https://github.com/exemplo/teste"]').exists()).toBe(true)
  })

  it('não mostra link de demo quando não há demoUrl', () => {
    expect(mountCard().text()).not.toContain('Demo')
  })

  it('avisa quando o código é privado', () => {
    const wrapper = mountCard({ repositoryUrl: undefined, privateRepo: true })
    expect(wrapper.text()).toContain('Código privado')
  })

  it('dá crédito a quem fez junto e mostra a minha parte', () => {
    const wrapper = mountCard({
      collaborators: [{ name: 'EduCsg', url: 'https://github.com/EduCsg' }],
      contribution: 65,
    })
    expect(wrapper.find('a[href="https://github.com/EduCsg"]').text()).toBe('EduCsg')
    expect(wrapper.text()).toContain('minha parte: 65%')
  })

  it('mostra o intervalo de anos quando o projeto passa de um ano', () => {
    expect(mountCard({ endedAt: '2026-08' }).text()).toContain('2024 — 2026')
  })
})
