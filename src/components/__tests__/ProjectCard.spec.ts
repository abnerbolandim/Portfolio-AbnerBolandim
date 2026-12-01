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

describe('ProjectCard', () => {
  it('renderiza título, resumo, categoria e tecnologias', () => {
    const wrapper = mount(ProjectCard, {
      props: { project },
      global: { stubs: { RouterLink: RouterLinkStub } },
    })

    expect(wrapper.text()).toContain('Projeto Teste')
    expect(wrapper.text()).toContain('Resumo do teste')
    expect(wrapper.text()).toContain('React')
    expect(wrapper.text()).toContain('Vite')
    expect(wrapper.find('a[href="https://github.com/exemplo/teste"]').exists()).toBe(true)
  })

  it('não mostra link de demo quando não há demoUrl', () => {
    const wrapper = mount(ProjectCard, {
      props: { project },
      global: { stubs: { RouterLink: RouterLinkStub } },
    })
    expect(wrapper.text()).not.toContain('Demo')
  })
})
