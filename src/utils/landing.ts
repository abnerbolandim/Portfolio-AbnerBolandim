export const FIELD = { width: 640, height: 300 }
export const GROUND = 262
export const RUNWAY = { from: 380, to: 610, aim: 430 }

const SPEED = 95
const GRAVITY = 70
const LIFT = 130
const CEILING = 20
export const SOFT = 42

export interface Plane {
  x: number
  y: number
  vy: number
}

export type Outcome = 'landed' | 'hard' | 'short' | 'long'

export const takeOff = (): Plane => ({ x: 0, y: 60, vy: 0 })

export function step(plane: Plane, dt: number, holding: boolean): Plane {
  const vy = plane.vy + (GRAVITY - (holding ? LIFT : 0)) * dt
  let y = plane.y + vy * dt
  if (y < CEILING) y = CEILING
  return { x: plane.x + SPEED * dt, y, vy: y === CEILING ? Math.max(0, vy) : vy }
}

export function outcome(plane: Plane): Outcome | undefined {
  if (plane.x > FIELD.width) return 'long'
  if (plane.y < GROUND) return undefined
  if (plane.x < RUNWAY.from) return 'short'
  if (plane.x > RUNWAY.to) return 'long'
  return plane.vy > SOFT ? 'hard' : 'landed'
}

export function score(plane: Plane) {
  const softness = (1 - Math.max(0, plane.vy) / SOFT) * 600
  const aim = Math.max(0, 1 - Math.abs(plane.x - RUNWAY.aim) / 200) * 400
  return Math.round(softness + aim)
}
