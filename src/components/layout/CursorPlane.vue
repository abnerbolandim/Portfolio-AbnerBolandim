<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { SHAPE, TRAIL_MS, fly, fresh, planeOn, type Flight, type Puff } from '@/utils/plane'
import { cursorTag } from '@/utils/cursorTag'
import { t } from '@/i18n'
import type { Messages } from '@/i18n/messages'

// a plane trails the mouse across the page and leaves a contrail; a click on a link
// or button sends it off like a takeoff. decoration only: it never takes a click
const canvas = ref<HTMLCanvasElement>()
const active = ref(false)
// over a link or a named button the plane carries a tag saying what the click will do
const tagEl = ref<HTMLElement>()
const tag = ref<keyof Messages>()

// it sits a little below and right of the pointer, so it never hides what is pointed at
const OFFSET = 26
const TAKEOFF_MS = 650
const RETURN_MS = 250

let ctx: CanvasRenderingContext2D | null = null
let shape: Path2D | undefined
let plane: Flight | undefined
let target: { x: number; y: number } | undefined
let trail: Puff[] = []
let takeoff: { at: number; x: number; y: number; heading: number } | undefined
let back = 0
let away = false
let frame = 0
let last = 0
let observer: MutationObserver | undefined
let colours = { body: '#f5a623', edge: '#16171a', smoke: '#464a50' }

const fine = () => window.matchMedia?.('(hover: hover) and (pointer: fine)').matches ?? false
const still = () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false

// the colours follow night mode and the lamps bought in the miles shop
function readColours() {
  const css = getComputedStyle(document.documentElement)
  const get = (name: string, fallback: string) => css.getPropertyValue(name).trim() || fallback
  colours = {
    body: get('--amber', '#f5a623'),
    edge: get('--dark-ink', '#16171a'),
    smoke: get('--ink-soft', '#464a50'),
  }
}

function size() {
  const el = canvas.value
  if (!el || !ctx) return
  const ratio = window.devicePixelRatio || 1
  el.width = Math.round(innerWidth * ratio)
  el.height = Math.round(innerHeight * ratio)
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
}

function drawPlane(x: number, y: number, heading: number, scale: number, alpha: number) {
  if (!ctx || !shape || alpha <= 0) return
  ctx.save()
  ctx.globalAlpha = alpha
  ctx.translate(x, y)
  ctx.rotate(heading)
  ctx.scale(scale * 1.5, scale * 1.5)
  ctx.fillStyle = colours.body
  ctx.strokeStyle = colours.edge
  ctx.lineWidth = 1
  ctx.lineJoin = 'round'
  ctx.fill(shape)
  ctx.stroke(shape)
  ctx.restore()
}

function tick(now: number) {
  frame = 0
  if (!ctx || !plane) return
  const ms = last ? now - last : 16
  last = now
  ctx.clearRect(0, 0, innerWidth, innerHeight)

  let x = plane.x
  let y = plane.y
  let heading = plane.heading
  let scale = 1
  let alpha = away ? 0 : 1

  if (takeoff) {
    // full throttle along the nose, climbing toward the viewer as it goes
    const p = Math.min(1, (now - takeoff.at) / TAKEOFF_MS)
    const run = 900 * p * p
    x = takeoff.x + Math.cos(takeoff.heading) * run
    y = takeoff.y + Math.sin(takeoff.heading) * run
    heading = takeoff.heading
    scale = 1 + p * 0.9
    alpha = 1 - p
    trail.push({ x, y, at: now })
    if (p >= 1) {
      takeoff = undefined
      // a fresh plane rolls in beside the pointer
      if (target) plane = { ...plane, x: target.x, y: target.y }
      back = now
    }
  } else if (target) {
    plane = fly(plane, target, ms)
    ;({ x, y, heading } = plane)
    if (plane.speed > 40) {
      // the contrail leaves from the tail, not the nose
      trail.push({ x: x - Math.cos(heading) * 12, y: y - Math.sin(heading) * 12, at: now })
    }
    if (back) {
      const p = Math.min(1, (now - back) / RETURN_MS)
      alpha *= p
      scale = 0.6 + p * 0.4
      if (p >= 1) back = 0
    }
  }

  trail = fresh(trail, now)
  ctx.lineCap = 'round'
  ctx.strokeStyle = colours.smoke
  for (let i = 1; i < trail.length; i++) {
    const a = trail[i - 1]!
    const b = trail[i]!
    const life = 1 - (now - b.at) / TRAIL_MS
    ctx.globalAlpha = life * 0.35
    ctx.lineWidth = 1 + life * 3
    ctx.beginPath()
    ctx.moveTo(a.x, a.y)
    ctx.lineTo(b.x, b.y)
    ctx.stroke()
  }
  ctx.globalAlpha = 1
  drawPlane(x, y, heading, scale, alpha)
  // the tag rides just behind the plane and stays on the ground during a takeoff
  const label = tagEl.value
  if (label) {
    label.style.translate = `${Math.round(x + 16)}px ${Math.round(y + 8)}px`
    label.style.opacity = tag.value && !takeoff ? String(alpha) : '0'
  }

  // the loop sleeps once the plane has landed and the smoke is gone
  const moving = takeoff || back || (plane.speed > 1 && !away) || trail.length
  if (moving) frame = requestAnimationFrame(tick)
  else last = 0
}

function wake() {
  frame ||= requestAnimationFrame(tick)
}

function onMove(event: PointerEvent) {
  if (event.pointerType === 'touch' || still()) return
  const next = cursorTag(event.target instanceof Element ? event.target : null)
  if (next !== tag.value) tag.value = next
  target = { x: event.clientX + OFFSET, y: event.clientY + OFFSET }
  if (!plane) {
    plane = { ...target, heading: Math.PI / 4, speed: 0 }
    back = performance.now()
  }
  if (away) {
    away = false
    back = performance.now()
  }
  wake()
}

function onLeave(event: PointerEvent) {
  if (event.relatedTarget) return
  away = true
  wake()
}

function onClick(event: MouseEvent) {
  if (!plane || takeoff || away) return
  if (!(event.target instanceof Element) || !event.target.closest('a, button, [role="button"]'))
    return
  takeoff = { at: performance.now(), x: plane.x, y: plane.y, heading: plane.heading }
  wake()
}

function start() {
  if (active.value || !planeOn.value || !fine() || still()) return
  active.value = true
}

function stop() {
  active.value = false
  cancelAnimationFrame(frame)
  frame = 0
  plane = undefined
  trail = []
  takeoff = undefined
}

// the canvas exists only while flying; listeners come and go with it
watch(canvas, (el) => {
  if (!el) {
    removeEventListener('pointermove', onMove)
    document.documentElement.removeEventListener('pointerout', onLeave)
    removeEventListener('click', onClick, true)
    removeEventListener('resize', size)
    observer?.disconnect()
    return
  }
  ctx = el.getContext('2d')
  shape = typeof Path2D === 'undefined' ? undefined : new Path2D(SHAPE)
  readColours()
  size()
  addEventListener('pointermove', onMove, { passive: true })
  document.documentElement.addEventListener('pointerout', onLeave)
  addEventListener('click', onClick, true)
  addEventListener('resize', size)
  observer = new MutationObserver(readColours)
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['data-night', 'data-shop'],
  })
})

watch(planeOn, (on) => (on ? start() : stop()))
onMounted(start)
onBeforeUnmount(stop)
</script>

<template>
  <canvas v-if="active" ref="canvas" class="cursor-plane" aria-hidden="true" />
  <span v-if="active" ref="tagEl" class="cursor-tag" aria-hidden="true">{{
    tag ? t(tag) : ''
  }}</span>
</template>

<style scoped>
.cursor-plane {
  position: fixed;
  inset: 0;
  z-index: 40;
  width: 100%;
  height: 100%;
  pointer-events: none;
}

/* a small luggage-style tag in the board's letters */
.cursor-tag {
  position: fixed;
  top: 0;
  left: 0;
  z-index: 40;
  padding: 2px 7px;
  background: var(--board);
  color: var(--amber);
  font-family: var(--font-board);
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  white-space: nowrap;
  pointer-events: none;
  opacity: 0;
  transition: opacity 120ms var(--ease-out);
}

@media print {
  .cursor-plane,
  .cursor-tag {
    display: none;
  }
}
</style>
