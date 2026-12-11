import { ref } from 'vue'
import { earn } from './miles'

const STORAGE_KEY = 'night'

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
  } catch {}
  const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  if (!reduce && document.startViewTransition) document.startViewTransition(() => apply(on))
  else apply(on)
}
