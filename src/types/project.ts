export type ProjectCategory = 'web' | 'vue' | 'mobile' | 'backend' | 'csharp' | 'python'

export const CATEGORY_LABELS: Record<ProjectCategory, string> = {
  web: 'Web',
  vue: 'Vue',
  mobile: 'Mobile',
  backend: 'Backend',
  csharp: 'C#',
  python: 'Python',
}

export type ProjectStatus = 'concluido' | 'em-andamento' | 'planejado'

export type ProjectContext = 'trabalho' | 'produto' | 'sob-medida' | 'estudo'

export interface Collaborator {
  name: string
  url?: string
}

export interface Project {
  slug: string
  title: string
  summary: string
  description: string
  category: ProjectCategory
  context: ProjectContext
  technologies: string[]
  status: ProjectStatus
  startedAt: string
  endedAt?: string
  repositoryUrl?: string
  privateRepo?: boolean
  demoUrl?: string
  image?: string
  featured?: boolean
  group?: string
  collaborators?: Collaborator[]
  contribution?: number
  en?: { title?: string; summary: string; description: string }
}
