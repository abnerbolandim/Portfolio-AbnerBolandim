import type { Project } from '@/types/project'

/**
 * Lista de projetos exibidos no portfólio.
 *
 * Os itens abaixo são EXEMPLOS — substitua pelos seus projetos reais.
 * Veja a seção "Adicionando um projeto" no README.
 */
export const projects: Project[] = [
  {
    slug: 'exemplo-react',
    title: 'Projeto React (exemplo)',
    summary: 'Aplicação SPA construída com React e hooks.',
    description:
      'Descreva aqui o problema que o projeto resolve, as decisões técnicas e o que você aprendeu.',
    category: 'react',
    technologies: ['React', 'TypeScript', 'Vite'],
    status: 'concluido',
    repositoryUrl: 'https://github.com/seu-usuario/exemplo-react',
    featured: true,
  },
  {
    slug: 'exemplo-javascript',
    title: 'Projeto JavaScript (exemplo)',
    summary: 'Projeto com JavaScript puro, manipulação de DOM e APIs.',
    description:
      'Descreva aqui o problema que o projeto resolve, as decisões técnicas e o que você aprendeu.',
    category: 'javascript',
    technologies: ['JavaScript', 'HTML', 'CSS'],
    status: 'concluido',
    repositoryUrl: 'https://github.com/seu-usuario/exemplo-javascript',
    featured: true,
  },
  {
    slug: 'exemplo-python',
    title: 'Projeto Python (exemplo)',
    summary: 'Script/automação ou análise de dados em Python.',
    description:
      'Descreva aqui o problema que o projeto resolve, as decisões técnicas e o que você aprendeu.',
    category: 'python',
    technologies: ['Python'],
    status: 'em-andamento',
    repositoryUrl: 'https://github.com/seu-usuario/exemplo-python',
    featured: true,
  },
  {
    slug: 'exemplo-backend',
    title: 'API Backend (exemplo)',
    summary: 'API REST — em breve.',
    description: 'Espaço reservado para os projetos de backend futuros.',
    category: 'backend',
    technologies: ['Node.js', 'PostgreSQL'],
    status: 'planejado',
  },
]
