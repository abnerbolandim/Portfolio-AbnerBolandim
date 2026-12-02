import type { DepartureRow, StatusTone } from '@/components/board/DepartureBoard.vue'
import type { Stage } from '@/data/career'
import { CATEGORY_LABELS, CONTEXT_LABELS, STATUS_LABELS, type Project } from '@/types/project'
import { formatMonth } from './date'

function stageStatus(stage: Stage): [string, StatusTone] {
  if (stage.current) return [stage.school ? 'Cursando' : 'Atual', 'now']
  if (stage.offTech) return ['Fora de TI', 'off']
  return ['Concluído', 'done']
}

/** career stages as departures, newest first */
export function careerRows(stages: Stage[]): DepartureRow[] {
  return [...stages].reverse().map((stage) => {
    const [status, tone] = stageStatus(stage)
    return {
      id: `${stage.from}-${stage.label}`,
      time: formatMonth(stage.from),
      destination: stage.title,
      detail: stage.school ? undefined : stage.place.split(',')[0],
      place: stage.city,
      status,
      tone,
    }
  })
}

const PROJECT_TONE: Record<Project['status'], StatusTone> = {
  'em-andamento': 'now',
  concluido: 'done',
  planejado: 'planned',
}

/** kind of work, main stack and the partner, as the small line under a project */
export function projectDetail(project: Project) {
  const parts = [CONTEXT_LABELS[project.context], ...project.technologies.slice(0, 3)]
  const partners = project.collaborators?.map((c) => c.name)
  if (partners?.length) parts.push(`com ${partners.join(', ')}`)
  return parts.join(' · ')
}

/** projects as departures; the platform column carries the category */
export function projectRows(projects: Project[]): DepartureRow[] {
  return projects.map((project) => ({
    id: project.slug,
    time: formatMonth(project.startedAt),
    destination: project.title,
    detail: projectDetail(project),
    place: CATEGORY_LABELS[project.category],
    status: STATUS_LABELS[project.status],
    tone: PROJECT_TONE[project.status],
    to: { name: 'project-detail', params: { slug: project.slug } },
  }))
}
