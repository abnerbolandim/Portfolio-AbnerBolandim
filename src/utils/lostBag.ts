/** the pages a lost bag can turn up on; one is drawn for each visit */
export const HIDING_PAGES = ['home', 'projects', 'project-detail', 'about'] as const
export type HidingPage = (typeof HIDING_PAGES)[number]

export interface Hideout {
  page: HidingPage
  /** three draws in [0, 1): which empty spot, then where inside it */
  seed: [number, number, number]
}

/** a box in page coordinates */
export interface Box {
  top: number
  bottom: number
  left: number
  right: number
}

export const BAG = { width: 48, height: 44 }
/** room kept clear between the bag and anything that can be read or clicked */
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

/** the same spot for the whole visit, so it can be looked for */
export function hideout(random: () => number = Math.random): Hideout {
  try {
    const saved: unknown = JSON.parse(sessionStorage.getItem(KEY) ?? 'null')
    if (isHideout(saved)) return saved
  } catch {
    // a new spot then
  }
  const spot: Hideout = {
    page: HIDING_PAGES[Math.floor(random() * HIDING_PAGES.length)]!,
    seed: [random(), random(), random()],
  }
  try {
    sessionStorage.setItem(KEY, JSON.stringify(spot))
  } catch {
    // it just moves on the next reload
  }
  return spot
}

/**
 * the empty background of a page, as areas where the bag's top-left corner can go:
 * the side margins next to the content, and the gaps between one block and the next
 */
export function emptyAreas(page: Box, content: Box, blocks: Box[]): Box[] {
  const areas: Box[] = []
  const fits = (a: Box) => a.right >= a.left && a.bottom >= a.top
  const top = page.top + CLEAR
  const bottom = page.bottom - CLEAR - BAG.height

  // beside the content, on screens wide enough to have margins
  areas.push({ top, bottom, left: page.left + CLEAR, right: content.left - CLEAR - BAG.width })
  areas.push({ top, bottom, left: content.right + CLEAR, right: page.right - CLEAR - BAG.width })

  // between the blocks, across the width of the content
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

/** the drawn spot inside the drawn area */
export function pick(areas: Box[], [which, x, y]: Hideout['seed']) {
  const area = areas[Math.floor(which * areas.length)]
  if (!area) return undefined
  return {
    left: Math.round(area.left + x * (area.right - area.left)),
    top: Math.round(area.top + y * (area.bottom - area.top)),
  }
}

const FOUND_KEY = 'lost-bag-found'

/** found on this visit; the next visit loses it somewhere else again */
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
  } catch {
    // then it may turn up again after a reload
  }
}
