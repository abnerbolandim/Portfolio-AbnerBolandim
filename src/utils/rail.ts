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

/** oldest first, each with its spot (%) and line height (%) */
export function placeProjects(projects: Project[]) {
  let last = -Infinity
  return [...projects]
    .sort((a, b) => a.startedAt.localeCompare(b.startedAt))
    .map((project) => {
      const at = Math.max(toMonthIndex(project.startedAt) + 0.5, last + MIN_GAP)
      last = at
      const height = HEIGHT[project.context] / (project.status === 'planejado' ? 2 : 1)
      return { project, x: railPct(at), height }
    })
}
