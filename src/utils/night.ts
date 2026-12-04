import { ref } from 'vue'
import { earn } from './miles'

const STORAGE_KEY = 'night'

// the script in index.html already chose before the first paint; this only reads its choice
const root = typeof document === 'undefined' ? undefined : document.documentElement

export const night = ref(root?.hasAttribute('data-night') ?? false)

function apply(on: boolean) {
  root?.toggleAttribute('data-night', on)
}

export function setNight(on: boolean) {
  earn('night')
  night.value = on
  try {
    localStorage.setItem(STORAGE_KEY, on ? 'on' : 'off')
  } catch {
    // the choice just won't be remembered
  }
  const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  // the lights fade instead of snapping, where the browser can do it
  if (!reduce && document.startViewTransition) document.startViewTransition(() => apply(on))
  else apply(on)
}
