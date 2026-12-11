import { ref } from 'vue'
import { earn } from './miles'

export const secretOpen = ref(false)

export function openSecret() {
  secretOpen.value = true
  earn('secret')
}

const TAPS = 5
const WINDOW = 2000
let taps: number[] = []

export function tapName() {
  const now = Date.now()
  taps = [...taps.filter((at) => now - at < WINDOW), now]
  if (taps.length < TAPS) return
  taps = []
  openSecret()
}
