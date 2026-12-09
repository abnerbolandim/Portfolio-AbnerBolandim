import { computed, ref } from 'vue'

/** what earns miles, once per visitor; the passport stops come first */
export const FEATS = {
  departures: 100,
  projects: 100,
  project: 100,
  journey: 100,
  contact: 200,
  xray: 150,
  night: 100,
  sound: 100,
  lang: 100,
  keys: 100,
  secret: 300,
  cv: 200,
  game: 200,
  announce: 100,
  pass: 100,
  bag: 100,
  rank: 100,
  seat: 100,
  belt: 100,
  visas: 100,
  lost: 250,
  tower: 150,
  frequent: 150,
  checkin: 150,
} as const
export type Feat = keyof typeof FEATS

// gold takes nearly every feat on the list, or a hidden one found along the way
export const TIERS = [
  { name: 'bronze', from: 0 },
  { name: 'silver', from: 1000 },
  { name: 'gold', from: 2200 },
] as const
export type Tier = (typeof TIERS)[number]['name']

const KEY = 'miles'
const isFeat = (value: unknown): value is Feat => typeof value === 'string' && value in FEATS

// unlike the passport, miles stay between visits
function load(): Feat[] {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]')
    return Array.isArray(saved) ? saved.filter(isFeat) : []
  } catch {
    return []
  }
}

export const earned = ref<Feat[]>(load())

export const miles = computed(() => earned.value.reduce((sum, feat) => sum + FEATS[feat], 0))

export const tier = computed<Tier>(() =>
  miles.value >= TIERS[2].from ? 'gold' : miles.value >= TIERS[1].from ? 'silver' : 'bronze',
)
export const nextTier = computed(() => TIERS.find((t) => t.from > miles.value))

/** what just landed, waiting to be announced */
export const arrivals = ref<{ feat: Feat; miles: number; upgrade?: Tier }[]>([])

export function earn(feat: Feat) {
  if (earned.value.includes(feat)) return
  const before = tier.value
  earned.value = [...earned.value, feat]
  try {
    localStorage.setItem(KEY, JSON.stringify(earned.value))
  } catch {
    // the miles just won't survive a reload
  }
  const after = tier.value
  arrivals.value = [
    ...arrivals.value,
    { feat, miles: FEATS[feat], upgrade: after !== before ? after : undefined },
  ]
}

/** test helper: a brand new member */
export function resetMiles() {
  earned.value = []
  arrivals.value = []
  try {
    localStorage.removeItem(KEY)
  } catch {
    // nothing saved
  }
}
