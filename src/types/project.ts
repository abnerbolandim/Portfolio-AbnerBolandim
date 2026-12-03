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
  /** English version, shown when the site is in EN; the title only when it is not a name */
  en?: { title?: string; summary: string; description: string }
}
