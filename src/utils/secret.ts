import { ref } from 'vue'
import { earn } from './miles'

/** the secret board is open; typing the name or tapping it five times opens it */
export const secretOpen = ref(false)

export function openSecret() {
  secretOpen.value = true
  earn('secret')
}

// five taps on the name within two seconds: the phone way in, where there is no keyboard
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
