// the security camera on the left wall: where it points, and which part of the page it shows

/** how far the camera can turn: a little up, a lot down, never back into the wall */
export const UP = -30
export const DOWN = 80

/** the angle, in degrees, that points from the camera to a spot dx, dy away */
export function aim(dx: number, dy: number) {
  const angle = (Math.atan2(dy, dx) * 180) / Math.PI
  return Math.min(Math.max(angle, UP), DOWN)
}

/** with nothing to watch, it pans slowly back and forth across the room */
export function sweep(ms: number) {
  return 25 + 35 * Math.sin(ms / 2200)
}

/** the last heading that has come up past the top of the screen, or -1 while none has */
export function headingInView(tops: number[], viewport: number) {
  let found = -1
  tops.forEach((top, i) => {
    if (top < viewport * 0.45) found = i
  })
  return found
}

/** the top of the page is CAM 01; each heading after it is the next camera */
export const camNumber = (heading: number) => String(heading + 2).padStart(2, '0')
