export const TAP = 10
export const PING = [18, 60, 18]
export const RUMBLE = [8, 30, 8, 30, 8, 30, 40]

export function buzz(pattern: number | number[]) {
  if (!window.matchMedia?.('(pointer: coarse)').matches) return
  if (typeof navigator.vibrate !== 'function') return
  if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return
  try {
    navigator.vibrate(pattern)
  } catch {}
}
