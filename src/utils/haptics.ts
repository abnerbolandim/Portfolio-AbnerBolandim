// a light touch in the hand at a few chosen moments; phones only (iPhones don't let
// websites vibrate, so there it is simply silent)
export const TAP = 10
export const PING = [18, 60, 18]
export const RUMBLE = [8, 30, 8, 30, 8, 30, 40]

export function buzz(pattern: number | number[]) {
  if (!window.matchMedia?.('(pointer: coarse)').matches) return
  if (typeof navigator.vibrate !== 'function') return
  // nothing before the visitor's first touch: the browser would refuse it anyway
  if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return
  try {
    navigator.vibrate(pattern)
  } catch {
    // blocked before the first tap; the moment just passes quietly
  }
}
