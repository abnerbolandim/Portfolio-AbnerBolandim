<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { SHAPE } from '@/utils/plane'
import {
  ANCHOR,
  altitude,
  headingAt,
  route as plot,
  trail,
  xAt,
  type Waypoint,
} from '@/utils/journey'

const LEAD = 140

const height = ref(0)
const width = ref(0)
const path = ref('')
const reached = ref(0)
const flying = ref(false)
const plane = ref<SVGSVGElement>()
const landing = ref<{ x: number; half: number; top: number; bottom: number; lamps: number[] }>()
const shadow = ref<SVGSVGElement>()

let points: Waypoint[] = []
let signs: { el: HTMLElement; y: number }[] = []
let start = 0
let end = 0
let heading = 90
let lastScroll = -1
let climbing = false
let observer: ResizeObserver | undefined
let rebuildTimer: ReturnType<typeof setTimeout> | undefined
let stop: (() => void) | undefined
let gone = false

function topLevelSections() {
  const main = document.querySelector('main')
  if (!main) return []
  return [...main.querySelectorAll<HTMLElement>('section')].filter(
    (section) =>
      !section.classList.contains('hero') &&
      !section.parentElement?.closest('section') &&
      section.offsetHeight > 0,
  )
}

function onPage(el: HTMLElement) {
  const rect = el.getBoundingClientRect()
  const spacer = el.closest<HTMLElement>('.pin-spacer')
  const pinned = spacer?.firstElementChild as HTMLElement | null
  if (!spacer || !pinned) {
    return { top: rect.top + window.scrollY, bottom: rect.bottom + window.scrollY }
  }
  const shift = spacer.getBoundingClientRect().top - pinned.getBoundingClientRect().top
  const top = rect.top + shift + window.scrollY
  if (el !== pinned) return { top, bottom: top + rect.height }
  return { top, bottom: spacer.getBoundingClientRect().bottom + window.scrollY }
}

function build() {
  const main = document.querySelector<HTMLElement>('main')
  const sections = topLevelSections()
  if (!main || !sections.length) {
    points = []
    path.value = ''
    return
  }
  const box = main.getBoundingClientRect()
  const pad = parseFloat(getComputedStyle(main).paddingLeft) || 0
  const edge = box.left + pad
  const view = document.documentElement.clientWidth
  const spans = sections.map(onPage)
  const footer = document.querySelector('footer')
  const docHeight = Math.round((footer ?? main).getBoundingClientRect().bottom + window.scrollY)
  start = Math.max(spans[0]!.top - LEAD, window.innerHeight * ANCHOR)
  end = docHeight - window.innerHeight * (1 - ANCHOR)
  points = plot(spans, { left: edge / 2, right: view - edge / 2 }, start, end)
  height.value = docHeight
  width.value = view
  path.value = trail(points)
  const lastX = points[points.length - 1]!.x
  const half = Math.round(Math.max(5, Math.min(14, Math.min(lastX, view - lastX) - 4)))
  const strip = { x: lastX, half, top: end - 300, bottom: end + 36 }
  const lamps: number[] = []
  for (let y = strip.top + 24; y < strip.bottom - 8; y += 32) lamps.push(y)
  landing.value = { ...strip, lamps }
  signs = [...main.querySelectorAll<HTMLElement>('h2.block__title')].map((el) => {
    const spot = onPage(el)
    const style = getComputedStyle(el)
    const line = parseFloat(style.lineHeight) || parseFloat(style.fontSize) * 1.1 || 0
    el.classList.add('sign-title')
    return { el, y: spot.top + Math.min(line, spot.bottom - spot.top) / 2 }
  })
  light(window.scrollY + window.innerHeight * ANCHOR, true)
  lastScroll = -1
  tick()
}

function light(y: number, instant = false) {
  for (const sign of signs) {
    const off = y < sign.y
    if (sign.el.classList.contains('is-off') === off) continue
    if (instant) sign.el.style.transition = 'none'
    sign.el.classList.toggle('is-off', off)
    if (instant) {
      void sign.el.offsetWidth
      sign.el.style.transition = ''
    }
  }
}

function tick() {
  const scroll = window.scrollY
  if (scroll === lastScroll) return
  climbing = scroll < lastScroll
  lastScroll = scroll
  const y = scroll + window.innerHeight * ANCHOR
  light(y)
  const airborne = points.length > 0 && y >= start
  flying.value = airborne
  reached.value = airborne ? y : 0
  if (!plane.value || !shadow.value) return
  if (!airborne) {
    shadow.value.style.opacity = '0'
    return
  }

  const x = xAt(points, y)
  const target = headingAt(points, y, climbing)
  heading += ((((target - heading) % 360) + 540) % 360) - 180
  const lift = altitude(y, start, end)
  const scale = 0.8 + lift * 0.35
  const screenY = window.innerHeight * ANCHOR
  plane.value.style.transform = `translate(${x}px, ${screenY}px) rotate(${heading}deg) scale(${scale})`
  shadow.value.style.transform = `translate(${x + 4 + lift * 14}px, ${screenY + 6 + lift * 20}px) rotate(${heading}deg) scale(${scale * 0.9})`
  shadow.value.style.opacity = String(0.2 + (1 - lift) * 0.25)
}

function keys(strip: { x: number; half: number; top: number }) {
  const left = strip.x - strip.half + 4
  const span = strip.half * 2 - 8
  return [8, 12, 16].map((dy) => `M${left} ${strip.top + dy}h${span}`).join('')
}

function schedule() {
  clearTimeout(rebuildTimer)
  rebuildTimer = setTimeout(build, 150)
}

onMounted(async () => {
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? true) return
  const [{ gsap }, { ScrollTrigger }] = await Promise.all([
    import('gsap'),
    import('gsap/ScrollTrigger'),
  ])
  if (gone) return
  gsap.registerPlugin(ScrollTrigger)
  gsap.ticker.add(tick)
  ScrollTrigger.addEventListener('refresh', schedule)
  observer = new ResizeObserver(schedule)
  observer.observe(document.body)
  build()
  stop = () => {
    gsap.ticker.remove(tick)
    ScrollTrigger.removeEventListener('refresh', schedule)
  }
})

onBeforeUnmount(() => {
  gone = true
  clearTimeout(rebuildTimer)
  observer?.disconnect()
  stop?.()
})

const current = useRoute()
watch(
  () => current.path,
  async () => {
    await nextTick()
    setTimeout(build, 700)
  },
)
</script>

<template>
  <div class="journey" :class="{ 'is-flying': flying }" aria-hidden="true">
    <svg
      v-if="path"
      class="journey__map"
      :width="width"
      :height="height"
      :viewBox="`0 0 ${width} ${height}`"
    >
      <defs>
        <clipPath id="journey-flown">
          <rect x="0" y="0" :width="width" :height="reached" />
        </clipPath>
      </defs>
      <path class="journey__route" :d="path" />
      <path class="journey__trail" :d="path" clip-path="url(#journey-flown)" />
      <g v-if="landing" class="journey__runway">
        <rect
          class="journey__strip"
          :x="landing.x - landing.half"
          :y="landing.top"
          :width="landing.half * 2"
          :height="landing.bottom - landing.top"
          rx="2"
        />
        <path class="journey__keys" :d="keys(landing)" />
        <path
          class="journey__centre"
          :d="`M${landing.x} ${landing.top + 26}V${landing.bottom - 6}`"
        />
        <template v-for="y in landing.lamps" :key="y">
          <circle
            class="journey__lamp"
            :class="{ 'is-lit': reached + 90 >= y }"
            :cx="landing.x - landing.half - 3"
            :cy="y"
            r="2.5"
          />
          <circle
            class="journey__lamp"
            :class="{ 'is-lit': reached + 90 >= y }"
            :cx="landing.x + landing.half + 3"
            :cy="y"
            r="2.5"
          />
        </template>
      </g>
    </svg>
    <svg ref="shadow" class="journey__plane journey__plane--shadow" viewBox="-12 -10 24 20">
      <path :d="SHAPE" />
    </svg>
    <svg ref="plane" class="journey__plane" viewBox="-12 -10 24 20">
      <path :d="SHAPE" />
    </svg>
  </div>
</template>

<style scoped>
.journey__map {
  position: absolute;
  top: 0;
  left: 0;
  z-index: 3;
  overflow: visible;
  pointer-events: none;
}

.journey__route {
  fill: none;
  stroke: var(--letter-dim);
  stroke-dasharray: 2 10;
  stroke-linecap: round;
  stroke-width: 2;
  opacity: 0.25;
}

.journey__trail {
  fill: none;
  stroke: var(--amber);
  stroke-dasharray: 10 8;
  stroke-linecap: round;
  stroke-width: 2.5;
  opacity: 0.85;
}

.journey__strip {
  fill: #2a2c30;
  stroke: #e9e6dc;
  stroke-width: 1.5;
}

.journey__keys,
.journey__centre {
  fill: none;
  stroke: #e9e6dc;
  stroke-width: 2;
}

.journey__centre {
  stroke-dasharray: 10 8;
  stroke-width: 1.5;
}

.journey__lamp {
  fill: var(--lamp-off);
  transition: fill 160ms var(--ease-out);
}

.journey__lamp.is-lit {
  fill: var(--amber);
}

.journey__plane {
  position: fixed;
  top: -16px;
  left: -19px;
  z-index: 6;
  width: 38px;
  height: 32px;
  fill: #f2f0ea;
  filter: drop-shadow(0 1px 0 rgb(0 0 0 / 0.45));
  opacity: 0;
  pointer-events: none;
  transition: opacity 250ms var(--ease-out);
}

.journey__plane--shadow {
  z-index: 5;
  fill: rgb(0 0 0 / 0.9);
  filter: blur(2px);
}

.is-flying .journey__plane:not(.journey__plane--shadow) {
  opacity: 1;
}

@media (max-width: 720px) {
  .journey__plane {
    top: -9px;
    left: -11px;
    width: 22px;
    height: 18px;
  }
}

@media print {
  .journey {
    display: none;
  }
}
</style>
