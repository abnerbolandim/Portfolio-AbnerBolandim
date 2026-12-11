import type { Project } from '@/types/project'
import type { Activity } from './activity'
import { activityDays } from './activity'
import { FEATS, type Feat } from './miles'
import { projects } from '@/data/projects'

const KEY = 'frequent'

export interface Visit {
  last: string
  seen: string[]
}

export interface Welcome {
  since: string
  fresh: Project[]
  contributions: number
}

export function today(now = new Date()) {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
}

export function readVisit(): Visit | undefined {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(KEY) ?? 'null')
    if (
      saved &&
      typeof saved === 'object' &&
      typeof (saved as Visit).last === 'string' &&
      Array.isArray((saved as Visit).seen)
    )
      return saved as Visit
  } catch {}
  return undefined
}

export function saveVisit(visit: Visit) {
  try {
    localStorage.setItem(KEY, JSON.stringify(visit))
  } catch {}
}

export function welcome(
  previous: Visit | undefined,
  day: string,
  projects: Project[],
  activity: Activity,
): Welcome | undefined {
  if (!previous || previous.last >= day) return undefined
  const fresh = projects.filter((p) => !previous.seen.includes(p.slug))
  const contributions = activityDays(activity)
    .filter((d) => d.date > previous.last)
    .reduce((sum, d) => sum + d.count, 0)
  return { since: previous.last, fresh, contributions }
}

const featured = projects.find((p) => p.featured) ?? projects[0]
export const FEAT_ROUTES: Partial<Record<Feat, string>> = {
  departures: '/',
  announce: '/',
  checkin: '/#check-in',
  projects: '/projetos',
  project: '/projetos',
  xray: `/projetos/${featured?.slug ?? ''}`,
  journey: '/sobre',
  bag: '/sobre#skills',
  contact: '/sobre#contato',
  cv: '/sobre#contato',
  pass: '/sobre#contato',
  seat: '/sobre#contato',
  game: '/voo-perdido',
  rank: '/voo-perdido',
  belt: '/voo-perdido',
}

export interface Trip {
  found: number
  total: number
  next: Feat[]
}

export function trip(earned: Feat[], count = 2): Trip {
  const feats = Object.keys(FEATS) as Feat[]
  const open = feats.filter((f) => f !== 'secret' && !earned.includes(f))
  const score = (f: Feat) => (FEAT_ROUTES[f] ? 1000 : 0) + FEATS[f]
  const next = open.sort((a, b) => score(b) - score(a)).slice(0, count)
  return { found: feats.filter((f) => earned.includes(f)).length, total: feats.length, next }
}
