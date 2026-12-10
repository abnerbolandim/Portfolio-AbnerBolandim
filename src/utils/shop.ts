import { computed, ref } from 'vue'
import { miles } from './miles'

/** the duty free: miles buy small changes to the site, kept in this browser */
export const ITEMS = {
  green: 400,
  clack: 300,
  sticker: 300,
  blue: 500,
  captain: 400,
  gold: 500,
} as const
export type Item = keyof typeof ITEMS

const KEY = 'shop'
// one board, one lamp colour: putting one on takes the other off
const LAMPS: Item[] = ['green', 'blue']
// what the page itself shows; index.html sets these before the first paint
const LOOKS: Item[] = ['green', 'blue', 'gold']
const isItem = (value: unknown): value is Item => typeof value === 'string' && value in ITEMS

function load(): { bought: Item[]; on: Item[] } {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? '{}') as Record<string, unknown>
    const bought = Array.isArray(saved.bought) ? saved.bought.filter(isItem) : []
    const on = Array.isArray(saved.on)
      ? saved.on.filter((i) => isItem(i) && bought.includes(i))
      : []
    return { bought, on }
  } catch {
    return { bought: [], on: [] }
  }
}

const saved = load()
export const bought = ref<Item[]>(saved.bought)
export const equipped = ref<Item[]>(saved.on)

// spending never lowers the tier: that counts every mile ever earned
export const spent = computed(() => bought.value.reduce((sum, item) => sum + ITEMS[item], 0))
export const balance = computed(() => Math.max(0, miles.value - spent.value))

const root = typeof document === 'undefined' ? undefined : document.documentElement

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify({ bought: bought.value, on: equipped.value }))
  } catch {
    // the purchase just won't survive a reload
  }
  const looks = equipped.value.filter((i) => LOOKS.includes(i))
  if (looks.length) root?.setAttribute('data-shop', looks.join(' '))
  else root?.removeAttribute('data-shop')
}

export const canBuy = (item: Item) => !bought.value.includes(item) && balance.value >= ITEMS[item]

function putOn(item: Item) {
  const others = LAMPS.includes(item) ? LAMPS : []
  equipped.value = [...equipped.value.filter((i) => !others.includes(i)), item]
}

/** buying puts the item on straight away */
export function buy(item: Item) {
  if (!canBuy(item)) return false
  bought.value = [...bought.value, item]
  putOn(item)
  save()
  return true
}

export function toggle(item: Item) {
  if (!bought.value.includes(item)) return
  if (equipped.value.includes(item)) equipped.value = equipped.value.filter((i) => i !== item)
  else putOn(item)
  save()
}

export const wearing = (item: Item) => equipped.value.includes(item)

/** test helper: an empty bag */
export function resetShop() {
  bought.value = []
  equipped.value = []
  try {
    localStorage.removeItem(KEY)
  } catch {
    // nothing saved
  }
  root?.removeAttribute('data-shop')
}
