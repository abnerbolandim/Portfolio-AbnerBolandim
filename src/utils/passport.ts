import { ref } from 'vue'
import { earn } from './miles'

/** the five stops of the site, stamped as the visitor reaches them */
export const STOPS = ['departures', 'projects', 'project', 'journey', 'contact'] as const
export type Stop = (typeof STOPS)[number]

const KEY = 'passport'

// kept for this visit only: a new visit starts a fresh passport
function load(): Stop[] {
  try {
    const saved: unknown = JSON.parse(sessionStorage.getItem(KEY) ?? '[]')
    return Array.isArray(saved) ? STOPS.filter((s) => saved.includes(s)) : []
  } catch {
    return []
  }
}

export const visited = ref<Stop[]>(load())

const KEY_AT = 'passport-at'

// when each stamp landed, for the date printed on it in the passport book
function loadTimes(): Partial<Record<Stop, number>> {
  try {
    const saved: unknown = JSON.parse(sessionStorage.getItem(KEY_AT) ?? '{}')
    if (typeof saved !== 'object' || saved === null) return {}
    const times: Partial<Record<Stop, number>> = {}
    for (const stop of STOPS) {
      const at = (saved as Record<string, unknown>)[stop]
      if (typeof at === 'number') times[stop] = at
    }
    return times
  } catch {
    return {}
  }
}

export const stampedAt = ref(loadTimes())

export function stamp(stop: Stop) {
  earn(stop)
  if (visited.value.includes(stop)) return
  visited.value = [...visited.value, stop]
  stampedAt.value = { ...stampedAt.value, [stop]: Date.now() }
  try {
    sessionStorage.setItem(KEY, JSON.stringify(visited.value))
    sessionStorage.setItem(KEY_AT, JSON.stringify(stampedAt.value))
  } catch {
    // the stamps just won't survive a reload
  }
}

/** where each stop is in the site, for the empty pages of the book */
export const STOP_ROUTES: Record<Stop, string> = {
  departures: '/',
  projects: '/projetos',
  project: '/projetos',
  journey: '/sobre',
  contact: '/sobre#contato',
}

const BY_ROUTE: Record<string, Stop> = {
  home: 'departures',
  projects: 'projects',
  'project-detail': 'project',
  about: 'journey',
}

export const stopFor = (routeName: unknown): Stop | undefined =>
  typeof routeName === 'string' ? BY_ROUTE[routeName] : undefined

/** test helper: an empty passport */
export function resetPassport() {
  visited.value = []
  stampedAt.value = {}
  try {
    sessionStorage.removeItem(KEY)
    sessionStorage.removeItem(KEY_AT)
  } catch {
    // nothing saved
  }
}
