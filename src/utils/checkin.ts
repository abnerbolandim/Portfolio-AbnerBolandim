// The recruiter check-in: three answers in, the matching projects and jobs out.
// Everything comes from the same data as the rest of the site; nothing is made up here.
import type { Project, ProjectCategory } from '@/types/project'
import type { Stage } from '@/data/career'

export type Area = 'fullstack' | 'backend' | 'frontend' | 'mobile'
export type Tech = 'csharp' | 'react' | 'vue' | 'node' | 'php' | 'python' | 'flutter'
export type Mode = 'remote' | 'hybrid' | 'onsite'

export const AREAS: Area[] = ['fullstack', 'backend', 'frontend', 'mobile']
export const TECHS: Tech[] = ['csharp', 'react', 'vue', 'node', 'php', 'python', 'flutter']
export const MODES: Mode[] = ['remote', 'hybrid', 'onsite']

/** the words that mean each technology in a project stack or a job note */
const TECH_WORDS: Record<Tech, string[]> = {
  csharp: ['C#', '.NET'],
  react: ['React', 'React Native'],
  vue: ['Vue', 'Vue 3'],
  node: ['NestJS', 'TypeScript', 'Node'],
  php: ['PHP', 'Laravel'],
  python: ['Python'],
  flutter: ['Flutter', 'Dart'],
}

const AREA_CATEGORIES: Record<Area, ProjectCategory[]> = {
  fullstack: ['csharp', 'backend', 'vue', 'web', 'mobile', 'python'],
  backend: ['backend', 'csharp', 'python'],
  frontend: ['vue', 'web'],
  mobile: ['mobile'],
}

const SHOWN = 3

const usesTech = (stack: string[], tech: Tech) => TECH_WORDS[tech].some((w) => stack.includes(w))

// paid work counts more than a product of my own, which counts more than a study
const CONTEXT_WEIGHT: Record<Project['context'], number> = {
  trabalho: 2,
  produto: 1,
  'sob-medida': 1,
  estudo: 0,
}

/** the projects that best fit the role: the stack weighs most, then the area, then real use */
export function matchProjects(area: Area, tech: Tech, projects: Project[]) {
  return projects
    .map((project, order) => {
      const stack = usesTech(project.technologies, tech)
      const field = AREA_CATEGORIES[area].includes(project.category)
      const score = (stack ? 3 : 0) + (field ? 2 : 0) + CONTEXT_WEIGHT[project.context]
      return { project, score, order, fits: stack || (field && area !== 'fullstack') }
    })
    .filter((m) => m.fits)
    .sort((a, b) => b.score - a.score || a.order - b.order)
    .slice(0, SHOWN)
    .map((m) => m.project)
}

/** the tech jobs whose description names the technology */
export function matchJobs(tech: Tech, career: Stage[]) {
  return career
    .filter((s) => !s.school && !s.offTech)
    .filter((s) => TECH_WORDS[tech].some((w) => `${s.title} ${s.note ?? ''}`.includes(w)))
    .reverse()
}
