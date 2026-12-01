/**
 * Categorias usadas para agrupar e filtrar os projetos do portfólio.
 * Para adicionar uma nova categoria (ex.: 'mobile'), inclua aqui
 * e adicione o rótulo correspondente em `CATEGORY_LABELS`.
 */
export type ProjectCategory = 'react' | 'javascript' | 'python' | 'backend'

export const CATEGORY_LABELS: Record<ProjectCategory, string> = {
  react: 'React',
  javascript: 'JavaScript',
  python: 'Python',
  backend: 'Backend',
}

export type ProjectStatus = 'concluido' | 'em-andamento' | 'planejado'

export const STATUS_LABELS: Record<ProjectStatus, string> = {
  concluido: 'Concluído',
  'em-andamento': 'Em andamento',
  planejado: 'Planejado',
}

export interface Project {
  /** Identificador único, usado na URL (/projetos/:slug). */
  slug: string
  title: string
  /** Resumo curto exibido no card. */
  summary: string
  /** Descrição completa exibida na página de detalhes. */
  description: string
  category: ProjectCategory
  /** Tecnologias usadas (ex.: ['React', 'Vite', 'Tailwind']). */
  technologies: string[]
  status: ProjectStatus
  repositoryUrl?: string
  demoUrl?: string
  /** Caminho de imagem em /public (ex.: '/images/projetos/meu-app.png'). */
  image?: string
  featured?: boolean
}
