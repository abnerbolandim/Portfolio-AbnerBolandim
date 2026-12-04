/**
 * the landing game's top five, kept in the visitor's own browser.
 * each pilot signs with three letters, like an old arcade board
 */
export interface Entry {
  initials: string
  points: number
  /** when it was set, to tell two equal scores apart */
  at: number
}

export const RANK_KEY = 'landing-ranking'
export const RANK_SIZE = 5

/** letters and digits only, upper case, three at most */
export const cleanInitials = (text: string) =>
  text
    .normalize('NFD')
    .replace(/[^a-z0-9]/gi, '')
    .toUpperCase()
    .slice(0, 3)

const isEntry = (e: unknown): e is Entry =>
  typeof e === 'object' &&
  e !== null &&
  typeof (e as Entry).initials === 'string' &&
  typeof (e as Entry).points === 'number' &&
  typeof (e as Entry).at === 'number'

/** a broken or edited record is dropped, never trusted */
export function loadRanking(): Entry[] {
  try {
    const list: unknown = JSON.parse(localStorage.getItem(RANK_KEY) ?? '[]')
    if (!Array.isArray(list)) return []
    return sortRanking(
      list.filter(isEntry).map((e) => ({ ...e, initials: cleanInitials(e.initials) || '???' })),
    ).slice(0, RANK_SIZE)
  } catch {
    return []
  }
}

export function saveRanking(list: Entry[]) {
  try {
    localStorage.setItem(RANK_KEY, JSON.stringify(list))
  } catch {
    // the board just won't be kept
  }
}

// higher first; on a tie the older score keeps its place
const sortRanking = (list: Entry[]) => [...list].sort((a, b) => b.points - a.points || a.at - b.at)

/** whether a score earns a line on the board */
export const makesRanking = (list: Entry[], points: number) =>
  points > 0 && (list.length < RANK_SIZE || points > list[list.length - 1]!.points)

export const addToRanking = (list: Entry[], entry: Entry) =>
  sortRanking([...list, entry]).slice(0, RANK_SIZE)
