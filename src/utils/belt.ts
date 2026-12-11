import type { Project } from '@/types/project'

export const MAX_LEAN = 6

export const onBelt = (projects: Project[]) => projects.filter((p) => !!p.image)

export function tagCode(project: Project, index: number) {
  const letters = project.slug.replace(/[^a-z]/gi, '').slice(0, 3).toUpperCase()
  return `${letters} ${String(index + 1).padStart(2, '0')}`
}

export function lean(velocity: number) {
  const value = -velocity / 300
  return Math.max(-MAX_LEAN, Math.min(MAX_LEAN, value))
}

export function scrollToShow(
  range: { start: number; end: number },
  travel: number,
  card: { left: number; width: number },
  view: number,
) {
  if (travel <= 0) return range.start
  const wanted = card.left + card.width / 2 - view / 2
  const progress = Math.max(0, Math.min(1, wanted / travel))
  return range.start + progress * (range.end - range.start)
}
