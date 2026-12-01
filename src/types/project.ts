export type ProjectCategory = 'web' | 'vue' | 'mobile' | 'backend' | 'csharp' | 'python'

export const CATEGORY_LABELS: Record<ProjectCategory, string> = {
  web: 'Web',
  vue: 'Vue',
  mobile: 'Mobile',
  backend: 'Backend',
  csharp: 'C#',
  python: 'Python',
}

// one emission line per category; sodium stays free for "current"
export const CATEGORY_LINES: Record<ProjectCategory, string> = {
  web: 'var(--em-cyan)',
  vue: 'var(--em-green)',
  mobile: 'var(--em-violet)',
  backend: 'var(--em-orange)',
  csharp: 'var(--em-indigo)',
  python: 'var(--em-red)',
}

export type ProjectStatus = 'concluido' | 'em-andamento' | 'planejado'

export const STATUS_LABELS: Record<ProjectStatus, string> = {
  concluido: 'Concluído',
  'em-andamento': 'Em andamento',
  planejado: 'Planejado',
}

export type ProjectContext = 'produto' | 'sob-medida' | 'estudo'

export const CONTEXT_LABELS: Record<ProjectContext, string> = {
  produto: 'Produto',
  'sob-medida': 'Site sob medida',
  estudo: 'Estudo',
}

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
  /** 'YYYY-MM' */
  startedAt: string
  endedAt?: string
  repositoryUrl?: string
  /** repo exists but can't be shared */
  privateRepo?: boolean
  demoUrl?: string
  image?: string
  featured?: boolean
  /** links the parts of one product, e.g. KodaPet */
  group?: string
  collaborators?: Collaborator[]
  /** rough share of the work done by Abner, 0-100 */
  contribution?: number
}
