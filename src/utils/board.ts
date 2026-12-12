import type { DepartureRow, StatusTone } from '@/components/board/DepartureBoard.vue'
import type { Stage } from '@/data/career'
import type { Certificate } from '@/data/certificates'
import type { Leg } from '@/data/trail'
import { t, tr } from '@/i18n'
import { CATEGORY_LABELS, type Project } from '@/types/project'
import { formatMonth, formatRange } from './date'

function stageStatus(stage: Stage): [string, StatusTone] {
  if (stage.current) return [t(stage.school ? 'stage.studying' : 'stage.current'), 'now']
  if (stage.offTech) return [t('stage.offTech'), 'off']
  return [t('stage.done'), 'done']
}

const keepWhole = (place: string) => place.replace(/-/g, '-⁠')

export function cloudRow(): DepartureRow {
  return {
    id: 'salesforce',
    time: t('cloud.time'),
    destination: t('cloud.destination'),
    detail: t('cloud.detail'),
    place: t('cloud.place'),
    status: t('cloud.status'),
    tone: 'planned',
    info: { period: t('cloud.period'), text: t('cloud.note') },
  }
}

export function trailRows(legs: Leg[], progress: { started: boolean; at: number }): DepartureRow[] {
  return legs.map((leg, i) => {
    const weeks = leg.from === leg.to ? String(leg.from) : `${leg.from}–${leg.to}`
    const [status, tone]: [string, StatusTone] =
      i < progress.at
        ? [t('trail.done'), 'done']
        : i === progress.at
          ? [t(progress.started ? 'trail.now' : 'trail.next'), 'now']
          : [t('trail.planned'), 'planned']
    return {
      id: `trail-${i}`,
      time: t('trail.week', { n: weeks }),
      destination: tr(leg, 'title'),
      detail: tr(leg, 'detail'),
      place: t(`trail.${leg.track}`),
      status,
      tone,
      info: {
        period: t(leg.from === leg.to ? 'trail.oneWeek' : 'trail.weeks', { n: weeks }),
        text: tr(leg, 'note'),
      },
    }
  })
}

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
      info: {
        period: stage.current
          ? t('board.since', { date: formatMonth(stage.from) })
          : formatRange(stage.from, stage.to),
        text: tr(stage, 'note'),
      },
    }
  })
}

const OFF_BOARD: Certificate['area'][] = ['industria', 'outros']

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

export function projectDetail(project: Project) {
  const parts = [t(`context.${project.context}`), ...project.technologies.slice(0, 3)]
  const partners = project.collaborators?.map((c) => c.name)
  if (partners?.length) parts.push(t('with', { names: partners.join(', ') }))
  return parts.join(' · ')
}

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
