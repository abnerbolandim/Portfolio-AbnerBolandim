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

/**
 * initials the board refuses: swear words and slurs in English, Portuguese and Spanish.
 * kept in ROT13 so the list does not read as plain text in the source
 */
const BLOCKED = new Set(
  (
    'NFF SHX SHP SPX SHD SHK XXX AVT ATE ATN AVD SNT SNC PHZ PAG WVM GVG QVX QVP QPX PBX PBP ' +
    'FRK KKK JGS XLF UBR FUG OPU AMV FF UU GJG FYG PH PHM CNH CDC IFS IGP GAP SQC XPG XEY PEY ' +
    'CAP OPG CHG CGN ZEQ KBG CVX CVP CVE CED UQC PGZ CGZ PFZ IET ZZT ZEP PAB CWN PUT'
  )
    .split(' ')
    .map((word) =>
      word.replace(/[A-Z]/g, (c) => String.fromCharCode(((c.charCodeAt(0) - 52) % 26) + 65)),
    ),
)

// numbers standing in for letters: N1G, F4G, 455
const LEET: Record<string, string> = {
  '0': 'O',
  '1': 'I',
  '3': 'E',
  '4': 'A',
  '5': 'S',
  '7': 'T',
  '8': 'B',
}

/** whether the board should refuse these initials */
export function isRude(initials: string) {
  const clean = cleanInitials(initials)
  if (clean === '88') return true
  return BLOCKED.has(clean) || BLOCKED.has(clean.replace(/[0-9]/g, (d) => LEET[d] ?? d))
}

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
      list.filter(isEntry).map((e) => {
        const initials = cleanInitials(e.initials)
        return { ...e, initials: initials && !isRude(initials) ? initials : '???' }
      }),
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
