// "welcome back": what changed on the board since the visitor's last day here.
// Only the date and the project addresses already seen are kept, in this browser.
import type { Project } from '@/types/project'
import type { Activity } from './activity'
import { activityDays } from './activity'
import { FEATS, type Feat } from './miles'

const KEY = 'frequent'

export interface Visit {
  /** 'YYYY-MM-DD', the visitor's own calendar day */
  last: string
  seen: string[]
}

export interface Welcome {
  since: string
  fresh: Project[]
  contributions: number
}

/** the visitor's local day, not UTC: a visit at 23h is still today */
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
  } catch {
    // unreadable: treated as a first visit
  }
  return undefined
}

export function saveVisit(visit: Visit) {
  try {
    localStorage.setItem(KEY, JSON.stringify(visit))
  } catch {
    // storage blocked: every visit is a first one
  }
}

/** nothing on a first visit or a second one the same day; otherwise what's new since then */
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

export interface Trip {
  found: number
  total: number
  /** the richest feats still open, so the visitor knows where to go next */
  next: Feat[]
}

/** the visitor's own side of the welcome: how much of the board they found so far */
export function trip(earned: Feat[], count = 2): Trip {
  const feats = Object.keys(FEATS) as Feat[]
  // the secret board stays a secret, even here
  const open = feats.filter((f) => f !== 'secret' && !earned.includes(f))
  const next = open.sort((a, b) => FEATS[b] - FEATS[a]).slice(0, count)
  return { found: feats.filter((f) => earned.includes(f)).length, total: feats.length, next }
}
