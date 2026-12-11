import type { DepartureRow, StatusTone } from '@/components/board/DepartureBoard.vue'
import type { Stage } from '@/data/career'
import type { Certificate } from '@/data/certificates'
import { t, tr } from '@/i18n'
import { CATEGORY_LABELS, type Project } from '@/types/project'
import { formatMonth, formatRange } from './date'

function stageStatus(stage: Stage): [string, StatusTone] {
  if (stage.current) return [t(stage.school ? 'stage.studying' : 'stage.current'), 'now']
  if (stage.offTech) return [t('stage.offTech'), 'off']
  return [t('stage.done'), 'done']
}

// an invisible word joiner after each hyphen, so "Albergaria-a-Velha" never breaks
// at "A-" on a narrow column (the board font has no non-breaking hyphen of its own)
const keepWhole = (place: string) => place.replace(/-/g, '-⁠')

/** career stages as departures, newest first */
export function careerRows(stages: Stage[]): DepartureRow[] {
  return [...stages].reverse().map((stage) => {
    const [status, tone] = stageStatus(stage)
    return {
      id: `${stage.from}-${stage.label}`,
      time: formatMonth(stage.from),
      destination: tr(stage, 'title'),
      detail: stage.school ? undefined : stage.place.split(',')[0],
      place: keepWhole(stage.city),
      status,
      tone,
      // what the monitor shows while the row is pointed at
      info: {
        period: stage.current
          ? t('board.since', { date: formatMonth(stage.from) })
          : formatRange(stage.from, stage.to),
        text: tr(stage, 'note'),
      },
    }
  })
}

// the factory courses already show up as jobs on the departures board
const OFF_BOARD: Certificate['area'][] = ['industria', 'outros']

/** the latest certificates as arrivals: what landed, and where it came from */
export function arrivalRows(certificates: Certificate[], limit = 5): DepartureRow[] {
  return certificates
    .filter((cert) => !OFF_BOARD.includes(cert.area))
    .slice(0, limit)
    .map((cert) => ({
      id: cert.title,
      time: formatMonth(cert.issuedAt),
      destination: tr(cert, 'title'),
      detail: t(`area.${cert.area}`),
      place: cert.issuer,
      status: t('arrivals.landed'),
      tone: 'done',
    }))
}

const PROJECT_TONE: Record<Project['status'], StatusTone> = {
  'em-andamento': 'now',
  concluido: 'done',
  planejado: 'planned',
}

/** kind of work, main stack and the partner, as the small line under a project */
export function projectDetail(project: Project) {
  const parts = [t(`context.${project.context}`), ...project.technologies.slice(0, 3)]
  const partners = project.collaborators?.map((c) => c.name)
  if (partners?.length) parts.push(t('with', { names: partners.join(', ') }))
  return parts.join(' · ')
}

/** projects as departures; the platform column carries the category */
export function projectRows(projects: Project[]): DepartureRow[] {
  return projects.map((project) => ({
    id: project.slug,
    time: formatMonth(project.startedAt),
    destination: tr(project, 'title'),
    detail: projectDetail(project),
    place: CATEGORY_LABELS[project.category],
    status: t(`status.${project.status}`),
    tone: PROJECT_TONE[project.status],
    to: { name: 'project-detail', params: { slug: project.slug } },
    image: project.image,
  }))
}
