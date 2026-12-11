export const ANCHOR = 0.62

export const filled = (top: number, height: number, line: number) =>
  height <= 0 ? (line >= top ? 1 : 0) : Math.max(0, Math.min(1, (line - top) / height))

export interface Span {
  top: number
  bottom: number
}

export interface Lanes {
  left: number
  right: number
}

export interface Waypoint {
  y: number
  x: number
}

export const TURN = 48

export function route(sections: Span[], lanes: Lanes, start: number, end: number): Waypoint[] {
  const points: Waypoint[] = [{ y: start, x: lanes.right }]
  sections.forEach((section, i) => {
    const x = i % 2 === 0 ? lanes.right : lanes.left
    points.push({ y: section.top + TURN, x }, { y: section.bottom - TURN, x })
  })
  points.push({ y: end, x: points[points.length - 1]!.x })
  return points.filter((point, i) => i === 0 || point.y > points[i - 1]!.y)
}

const ease = (t: number) => (1 - Math.cos(Math.PI * t)) / 2

export function xAt(points: Waypoint[], y: number) {
  if (!points.length) return 0
  if (y <= points[0]!.y) return points[0]!.x
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1]!
    const b = points[i]!
    if (y <= b.y) return a.x + (b.x - a.x) * ease((y - a.y) / (b.y - a.y))
  }
  return points[points.length - 1]!.x
}

export function headingAt(points: Waypoint[], y: number, climbing = false) {
  const dx = xAt(points, y + 2) - xAt(points, y - 2)
  const dy = 4
  const angle = (Math.atan2(dy, dx) * 180) / Math.PI
  return climbing ? angle - 180 : angle
}

export function trail(points: Waypoint[], step = 12) {
  if (points.length < 2) return ''
  const first = points[0]!.y
  const last = points[points.length - 1]!.y
  const parts = [`M${points[0]!.x.toFixed(1)} ${first.toFixed(1)}`]
  for (let y = first + step; y < last; y += step)
    parts.push(`L${xAt(points, y).toFixed(1)} ${y.toFixed(1)}`)
  parts.push(`L${points[points.length - 1]!.x.toFixed(1)} ${last.toFixed(1)}`)
  return parts.join('')
}

export function altitude(y: number, start: number, end: number, reach = 260) {
  const climb = Math.min(Math.max((y - start) / reach, 0), 1)
  const descent = Math.min(Math.max((end - y) / reach, 0), 1)
  return Math.min(climb, descent)
}

export const approach = (from: number, to: number, dt: number, tau: number) =>
  to + (from - to) * Math.exp(-dt / tau)

export const turnToward = (from: number, to: number, dt: number, tau: number) => {
  const gap = ((((to - from) % 360) + 540) % 360) - 180
  return from + gap * (1 - Math.exp(-dt / tau))
}

export interface Orbit {
  cx: number
  cy: number
  r: number
  dir: 1 | -1
  angle: number
}

export function holding(x: number, y: number, heading: number, view: number): Orbit {
  const room = Math.min(x, view - x)
  const r = Math.max(12, Math.min(34, (room - 12) / 2))
  const outward = x < view / 2 ? -1 : 1
  const wanted = room >= 2 * r + 6 ? outward : -outward
  const rad = (heading * Math.PI) / 180
  const right = -Math.sin(rad)
  const dir: 1 | -1 = Math.sign(right || 1) === wanted ? 1 : -1
  const px = dir * -Math.sin(rad)
  const py = dir * Math.cos(rad)
  const cx = x + px * r
  const cy = y + py * r
  return { cx, cy, r, dir, angle: Math.atan2(y - cy, x - cx) }
}

export function onOrbit(orbit: Orbit) {
  return {
    x: orbit.cx + orbit.r * Math.cos(orbit.angle),
    y: orbit.cy + orbit.r * Math.sin(orbit.angle),
    heading: (orbit.angle * 180) / Math.PI + orbit.dir * 90,
  }
}

export const smooth = (t: number) => {
  const c = Math.max(0, Math.min(1, t))
  return c * c * (3 - 2 * c)
}
