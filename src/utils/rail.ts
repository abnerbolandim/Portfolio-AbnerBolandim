import type { Project } from '@/types/project'
import { currentMonth, toMonthIndex } from './date'

export const FIRST_YEAR = 2020

const start = FIRST_YEAR * 12
export const railEnd = toMonthIndex(currentMonth()) + 1

/** month index → % across the rail, 2020 to now */
export const railPct = (month: number) => ((month - start) / (railEnd - start)) * 100

// bigger work stands taller
const HEIGHT = { produto: 100, 'sob-medida': 72, estudo: 46 }
// projects from the same month get pushed apart a little
const MIN_GAP = 0.6

/** sorts by month and gives each item a spot (%) on the rail */
export function spread<T>(items: T[], monthOf: (item: T) => string) {
  let last = -Infinity
  return [...items]
    .sort((a, b) => monthOf(a).localeCompare(monthOf(b)))
    .map((item) => {
      const at = Math.max(toMonthIndex(monthOf(item)) + 0.5, last + MIN_GAP)
      last = at
      return { item, x: railPct(at) }
    })
}

/** oldest first, each with its spot (%) and line height (%) */
export function placeProjects(projects: Project[]) {
  return spread(projects, (p) => p.startedAt).map(({ item: project, x }) => ({
    project,
    x,
    height: HEIGHT[project.context] / (project.status === 'planejado' ? 2 : 1),
  }))
}

/** start (%) and width (%) of a span of months, both ends included */
export function railSpan(from: string, to: string) {
  const left = railPct(toMonthIndex(from))
  return { left, width: railPct(toMonthIndex(to) + 1) - left }
}
