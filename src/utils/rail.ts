import type { Project } from '@/types/project'
import { currentMonth, toMonthIndex } from './date'

export const FIRST_YEAR = 2020

const start = FIRST_YEAR * 12
export const railEnd = toMonthIndex(currentMonth()) + 1

export type Scale = (month: number) => number

/** month index → % across the rail, 2020 to now */
export const railPct: Scale = (month) => ((month - start) / (railEnd - start)) * 100

// on narrow screens the school years (no projects yet) get squeezed into
// the first 15%, so the busy part from mid 2022 on has room to breathe
const KNEE = toMonthIndex('2022-06')
const KNEE_AT = 15
export const compactPct: Scale = (month) =>
  month < KNEE
    ? ((month - start) / (KNEE - start)) * KNEE_AT
    : KNEE_AT + ((month - KNEE) / (railEnd - KNEE)) * (100 - KNEE_AT)

// bigger work stands taller, but never as tall as today's line
const HEIGHT = { produto: 70, 'sob-medida': 52, estudo: 34 }
// projects from the same month get pushed apart a little
const MIN_GAP = 0.6

/** sorts by month and gives each item a spot (%) on the rail */
export function spread<T>(items: T[], monthOf: (item: T) => string, pct: Scale = railPct) {
  let last = -Infinity
  return [...items]
    .sort((a, b) => monthOf(a).localeCompare(monthOf(b)))
    .map((item) => {
      const at = Math.max(toMonthIndex(monthOf(item)) + 0.5, last + MIN_GAP)
      last = at
      return { item, x: pct(at) }
    })
}

/** oldest first, each with its spot (%) and line height (%) */
export function placeProjects(projects: Project[], pct: Scale = railPct) {
  return spread(projects, (p) => p.startedAt, pct).map(({ item: project, x }) => ({
    project,
    x,
    height: HEIGHT[project.context] / (project.status === 'planejado' ? 2 : 1),
  }))
}

/** start (%) and width (%) of a span of months, both ends included */
export function railSpan(from: string, to: string, pct: Scale = railPct) {
  const left = pct(toMonthIndex(from))
  // a stage that runs into the future stops at today
  const end = Math.min(toMonthIndex(to) + 1, railEnd)
  return { left, width: pct(end) - left }
}
