export const UP = -30
export const DOWN = 80

export function aim(dx: number, dy: number) {
  const angle = (Math.atan2(dy, dx) * 180) / Math.PI
  return Math.min(Math.max(angle, UP), DOWN)
}

export function sweep(ms: number) {
  return 25 + 35 * Math.sin(ms / 2200)
}

export function headingInView(tops: number[], viewport: number) {
  let found = -1
  tops.forEach((top, i) => {
    if (top < viewport * 0.45) found = i
  })
  return found
}

export const camNumber = (heading: number) => String(heading + 2).padStart(2, '0')
