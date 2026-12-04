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

export function stamp(stop: Stop) {
  earn(stop)
  if (visited.value.includes(stop)) return
  visited.value = [...visited.value, stop]
  try {
    sessionStorage.setItem(KEY, JSON.stringify(visited.value))
  } catch {
    // the stamps just won't survive a reload
  }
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
  try {
    sessionStorage.removeItem(KEY)
  } catch {
    // nothing saved
  }
}
