export const HIDING_PAGES = ['home', 'projects', 'project-detail', 'about'] as const
export type HidingPage = (typeof HIDING_PAGES)[number]

export interface Hideout {
  page: HidingPage
  seed: [number, number, number]
}

export interface Box {
  top: number
  bottom: number
  left: number
  right: number
}

export const BAG = { width: 48, height: 44 }
const CLEAR = 16

const KEY = 'lost-bag'

const isDraw = (n: unknown) => typeof n === 'number' && n >= 0 && n < 1

const isHideout = (value: unknown): value is Hideout =>
  typeof value === 'object' &&
  value !== null &&
  HIDING_PAGES.includes((value as Hideout).page) &&
  Array.isArray((value as Hideout).seed) &&
  (value as Hideout).seed.length === 3 &&
  (value as Hideout).seed.every(isDraw)

export function hideout(random: () => number = Math.random): Hideout {
  try {
    const saved: unknown = JSON.parse(sessionStorage.getItem(KEY) ?? 'null')
    if (isHideout(saved)) return saved
  } catch {}
  const spot: Hideout = {
    page: HIDING_PAGES[Math.floor(random() * HIDING_PAGES.length)]!,
    seed: [random(), random(), random()],
  }
  try {
    sessionStorage.setItem(KEY, JSON.stringify(spot))
  } catch {}
  return spot
}

export function emptyAreas(page: Box, content: Box, blocks: Box[]): Box[] {
  const areas: Box[] = []
  const fits = (a: Box) => a.right >= a.left && a.bottom >= a.top
  const top = page.top + CLEAR
  const bottom = page.bottom - CLEAR - BAG.height

  areas.push({ top, bottom, left: page.left + CLEAR, right: content.left - CLEAR - BAG.width })
  areas.push({ top, bottom, left: content.right + CLEAR, right: page.right - CLEAR - BAG.width })

  const sorted = [...blocks].sort((a, b) => a.top - b.top)
  let above = page.top
  for (const block of [...sorted, { ...page, top: page.bottom }]) {
    areas.push({
      top: above + CLEAR,
      bottom: block.top - CLEAR - BAG.height,
      left: content.left,
      right: content.right - BAG.width,
    })
    above = Math.max(above, block.bottom)
  }
  return areas.filter(fits)
}

export function pick(areas: Box[], [which, x, y]: Hideout['seed']) {
  const area = areas[Math.floor(which * areas.length)]
  if (!area) return undefined
  return {
    left: Math.round(area.left + x * (area.right - area.left)),
    top: Math.round(area.top + y * (area.bottom - area.top)),
  }
}

const FOUND_KEY = 'lost-bag-found'

export function foundThisVisit() {
  try {
    return sessionStorage.getItem(FOUND_KEY) === '1'
  } catch {
    return false
  }
}

export function markFound() {
  try {
    sessionStorage.setItem(FOUND_KEY, '1')
  } catch {}
}
