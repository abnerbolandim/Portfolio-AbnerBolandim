import { ref } from 'vue'

const KEY = 'plane'

function saved() {
  try {
    return localStorage.getItem(KEY) !== 'off'
  } catch {
    return true
  }
}

export const planeOn = ref(saved())

export const SHAPE =
  'M11 0C11-.8 10-1.2 8-1.2L3-1.2-2-9-4-9-1.5-1.2-7-1.2-9-4.5-10.5-4.5-9.5 0-10.5 4.5-9 4.5-7 1.2-1.5 1.2-4 9-2 9 3 1.2 8 1.2C10 1.2 11 .8 11 0Z'

export function setPlane(on: boolean) {
  planeOn.value = on
  try {
    localStorage.setItem(KEY, on ? 'on' : 'off')
  } catch {}
}

export interface Flight {
  x: number
  y: number
  heading: number
  speed: number
}

export interface Puff {
  x: number
  y: number
  at: number
}

const PULL = 7
const TURN = 10
const CRUISE = 25
export const TRAIL_MS = 700

function turn(from: number, to: number) {
  return Math.atan2(Math.sin(to - from), Math.cos(to - from))
}

export function fly(plane: Flight, target: { x: number; y: number }, ms: number): Flight {
  const dt = Math.min(ms, 50) / 1000
  if (dt <= 0) return plane
  const k = 1 - Math.exp(-dt * PULL)
  const dx = (target.x - plane.x) * k
  const dy = (target.y - plane.y) * k
  const speed = Math.hypot(dx, dy) / dt
  const heading =
    speed > CRUISE
      ? plane.heading + turn(plane.heading, Math.atan2(dy, dx)) * (1 - Math.exp(-dt * TURN))
      : plane.heading
  return { x: plane.x + dx, y: plane.y + dy, heading, speed }
}

export const fresh = (trail: Puff[], now: number) => trail.filter((p) => now - p.at < TRAIL_MS)
