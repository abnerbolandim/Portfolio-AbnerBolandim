<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { lang, t } from '@/i18n'
import { monitorStatic } from '@/audio/flapSound'
import { aim, camNumber, headingInView, sweep } from '@/utils/cam'

// an old security camera on the left wall: it follows the mouse, pans the room when the
// mouse rests, and its little monitor shows which part of the page the visitor is in.
// decoration only, for wide screens with a mouse
const IDLE_MS = 3000
// where the arm holds the camera, in the drawing's own units (drawn at 1:1)
const PIVOT = { x: 16, y: 14 }

const unit = ref<SVGSVGElement>()
const body = ref<SVGGElement>()
const number = ref(camNumber(-1))
const label = ref('')
const clock = ref('')
const feed = ref(0)
const route = useRoute()

const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
const wide = window.matchMedia?.('(min-width: 1280px)')

let pivot = { x: 0, y: 0 }
let mouse: { x: number; y: number } | undefined
let lastMove = -Infinity
let angle = sweep(0)
let frame = 0
let scrollFrame = 0
let timer: ReturnType<typeof setInterval> | undefined
let rest: ReturnType<typeof setTimeout> | undefined
let running = false

function measure() {
  const box = unit.value?.getBoundingClientRect()
  if (box) pivot = { x: box.left + PIVOT.x, y: box.top + PIVOT.y }
}

function tick(now: number) {
  frame = 0
  const idle = !mouse || now - lastMove > IDLE_MS
  // reduced motion: it turns to the mouse at once and stays put when the mouse rests
  if (idle && still) return
  const target = idle ? sweep(now) : aim(mouse!.x - pivot.x, mouse!.y - pivot.y)
  angle += (target - angle) * (still ? 1 : 0.15)
  body.value?.style.setProperty('transform', `rotate(${angle.toFixed(2)}deg)`)
  if (idle || Math.abs(target - angle) > 0.1) frame = requestAnimationFrame(tick)
}

const wake = () => (frame ||= requestAnimationFrame(tick))

function onMove(event: PointerEvent) {
  if (event.pointerType !== 'mouse') return
  mouse = { x: event.clientX, y: event.clientY }
  lastMove = performance.now()
  wake()
  // once the mouse has rested a while, the camera starts panning on its own
  clearTimeout(rest)
  rest = setTimeout(wake, IDLE_MS + 50)
}

// the monitor names the section that has come up past the top of the screen
function look() {
  scrollFrame = 0
  const headings = [...document.querySelectorAll<HTMLElement>('main h2')]
  const i = headingInView(
    headings.map((h) => h.getBoundingClientRect().top),
    window.innerHeight,
  )
  // above the first section: the lobby on the home page, the page's own title elsewhere
  const top = route.path === '/' ? '' : document.querySelector('main h1')?.textContent?.trim()
  const next = i < 0 ? top || t('cam.lobby') : (headings[i]!.textContent ?? '').trim()
  if (next === label.value) return
  // a burst of static between cameras, but not on the very first picture
  if (label.value) {
    feed.value++
    monitorStatic()
  }
  label.value = next
  number.value = camNumber(i)
}

const onScroll = () => (scrollFrame ||= requestAnimationFrame(look))

function tickClock() {
  clock.value = new Date().toLocaleTimeString('pt-BR', { hour12: false })
}

function start() {
  if (running) return
  running = true
  measure()
  look()
  tickClock()
  timer = setInterval(tickClock, 1000)
  window.addEventListener('pointermove', onMove, { passive: true })
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('resize', measure)
  wake()
}

function stop() {
  running = false
  clearInterval(timer)
  clearTimeout(rest)
  cancelAnimationFrame(frame)
  cancelAnimationFrame(scrollFrame)
  frame = scrollFrame = 0
  window.removeEventListener('pointermove', onMove)
  window.removeEventListener('scroll', onScroll)
  window.removeEventListener('resize', measure)
}

// hidden on narrower screens, and then it does nothing at all
const toggle = () => ((wide?.matches ?? true) ? start() : stop())

onMounted(() => {
  toggle()
  wide?.addEventListener('change', toggle)
})
onBeforeUnmount(() => {
  stop()
  wide?.removeEventListener('change', toggle)
})

// a new page or language: look again once the new headings are in
watch([() => route.path, lang], async () => {
  await nextTick()
  setTimeout(look, 400)
})
</script>

<template>
  <div class="cam" aria-hidden="true">
    <svg ref="unit" class="cam__unit" viewBox="0 0 64 44" width="64" height="44">
      <rect class="cam__plate" x="0" y="5" width="6" height="20" rx="1" />
      <path class="cam__arm" d="M6 14 H16" />
      <g ref="body" class="cam__body">
        <path class="cam__hood" d="M11 6 H54 L57 9 H11 Z" />
        <rect class="cam__case" x="13" y="9" width="40" height="12" rx="2" />
        <rect class="cam__lens" x="53" y="10.5" width="5" height="9" rx="1" />
        <circle class="cam__led" cx="19" cy="15" r="1.6" />
      </g>
    </svg>

    <div class="crt">
      <div class="crt__screen">
        <span class="crt__top">
          <span>CAM {{ number }}</span>
          <span class="crt__rec">● REC</span>
        </span>
        <span class="crt__label">{{ label }}</span>
        <span class="crt__time">{{ clock }}</span>
        <span v-if="feed && !still" :key="feed" class="crt__static" />
      </div>
    </div>
  </div>
</template>

<style scoped>
.cam {
  display: none;
}

@media (min-width: 1280px) {
  .cam {
    position: fixed;
    top: 24vh;
    left: 8px;
    z-index: 5;
    display: grid;
    gap: 14px;
    justify-items: start;
    pointer-events: none;
  }
}

.cam__unit {
  overflow: visible;
}

.cam__plate {
  fill: var(--steel-dark);
}

.cam__arm {
  stroke: var(--steel);
  stroke-width: 4;
  stroke-linecap: round;
}

.cam__body {
  transform-box: view-box;
  transform-origin: 16px 14px;
  transform: rotate(25deg);
}

.cam__hood {
  fill: var(--steel);
}

.cam__case {
  fill: #d9d6cc;
  stroke: var(--steel-dark);
  stroke-width: 1;
}

.cam__lens {
  fill: #16171a;
}

.cam__led {
  fill: #e5484d;
  animation: rec 1.2s steps(1) infinite;
}

@keyframes rec {
  50% {
    opacity: 0.2;
  }
}

/* a small CRT under it: green letters, scan lines and a curved, darker edge */
.crt {
  width: 88px;
  padding: 5px;
  background: var(--steel);
  border-radius: 6px;
  box-shadow:
    inset 0 0 0 1px var(--hinge),
    0 10px 20px -10px rgb(0 0 0 / 0.6);
}

.crt__screen {
  position: relative;
  display: grid;
  grid-template-rows: auto 1fr auto;
  gap: 2px;
  height: 64px;
  padding: 4px 5px;
  overflow: hidden;
  border-radius: 8px / 12px;
  background:
    repeating-linear-gradient(transparent 0 2px, rgb(0 0 0 / 0.35) 2px 3px),
    radial-gradient(circle at 50% 45%, #183324, #08130c 80%);
  color: #a8f0bd;
  font-family: var(--font-board);
  font-size: 9px;
  font-weight: 700;
  letter-spacing: 0.08em;
  line-height: 1.15;
  text-transform: uppercase;
  text-shadow: 0 0 4px rgb(120 255 160 / 0.6);
}

.crt__top {
  display: flex;
  justify-content: space-between;
}

.crt__rec {
  color: #ff8a8a;
  text-shadow: 0 0 4px rgb(255 90 90 / 0.7);
  animation: rec 1.2s steps(1) infinite;
}

.crt__label {
  align-self: center;
  display: -webkit-box;
  overflow: hidden;
  font-size: 11px;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  line-clamp: 2;
}

.crt__time {
  font-variant-numeric: tabular-nums;
  opacity: 0.8;
}

/* switching cameras: a quick flash of snow that fades out */
.crt__static {
  position: absolute;
  inset: 0;
  background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='90' height='70'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='1.4' numOctaves='2'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
  mix-blend-mode: screen;
  animation: snow 320ms steps(4) forwards;
}

@keyframes snow {
  0% {
    opacity: 0.95;
    background-position: 0 0;
  }
  50% {
    background-position: -30px 20px;
  }
  100% {
    opacity: 0;
    background-position: 20px -10px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .cam__led,
  .crt__rec {
    animation: none;
  }
}

@media print {
  .cam {
    display: none;
  }
}
</style>
