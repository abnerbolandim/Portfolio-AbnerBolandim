<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import map from '@/data/routeMap.json'
import { career } from '@/data/career'
import { t, tr } from '@/i18n'
import { formatRange } from '@/utils/date'
import { flapClick } from '@/audio/flapSound'

type Stop = 'br' | 'pt'
type Point = [number, number]

const BR = map.br as Point
const PT = map.pt as Point

// the board is a grid of lamps; the map data says which ones sit over land
const ground: Point[] = []
const sea: Point[] = []
for (let row = 0; row < map.rows; row++) {
  for (let col = 0; col < map.cols; col++) {
    const point: Point = [map.x0 + col * map.step, map.y0 + row * map.step]
    ;(map.land[row * map.cols + col] === '1' ? ground : sea).push(point)
  }
}

// a lamp is a dot of zero length with a round cap; one path draws them all
const lamps = (list: Point[]) => list.map(([x, y]) => `M${x.toFixed(1)} ${y.toFixed(1)}h0`).join('')
const land = lamps(ground)
const water = lamps(sea)
const near = (list: Point[], centre: Point, reach: number) =>
  list.filter(([x, y]) => Math.hypot(x - centre[0], y - centre[1]) < reach)

// the two flights bow apart, the way out higher over the ocean than the way back
function arc(from: Point, to: Point, bow: number) {
  const [x1, y1] = from
  const [x2, y2] = to
  const length = Math.hypot(x2 - x1, y2 - y1)
  const cx = (x1 + x2) / 2 + ((y2 - y1) / length) * bow
  const cy = (y1 + y2) / 2 - ((x2 - x1) / length) * bow
  // the middle of the curve, where its label goes
  const mid: Point = [(x1 + 2 * cx + x2) / 4, (y1 + 2 * cy + y2) / 4]
  return { d: `M${x1} ${y1}Q${cx} ${cy} ${x2} ${y2}`, mid }
}
const OUT = arc(BR, PT, 150)
const BACK = arc(PT, BR, 40)

// each stop keeps the stages lived there; the flights take their years from them
const inPortugal = (place: string) => place.includes('Portugal')
const stages = computed(() => ({
  br: career.filter((s) => !inPortugal(s.place)).reverse(),
  pt: career.filter((s) => inPortugal(s.place)).reverse(),
}))
const firstAbroad = career.find((s) => inPortugal(s.place))!
const home = career.find((s) => s.from > firstAbroad.from && !inPortugal(s.place))
const outYear = firstAbroad.from.slice(0, 4)
const backYear = home?.from.slice(0, 4) ?? ''

// a click or tap pins a city to the card, so the mouse can leave to scroll it;
// pointing at the other city only previews it until the mouse moves off
const pinned = ref<Stop>()
const peek = ref<Stop>()
const active = computed(() => peek.value ?? pinned.value)
const region = computed(() =>
  active.value ? lamps(near(ground, active.value === 'br' ? BR : PT, 70)) : '',
)

function pin(stop: Stop) {
  if (stop !== active.value) flapClick()
  pinned.value = stop
  peek.value = undefined
}

function preview(stop: Stop | undefined, event?: PointerEvent) {
  if (event?.pointerType === 'touch') return
  if (stop && stop !== active.value) flapClick()
  peek.value = stop
}

// the mouse is a torch: lamps around it come on as it moves over the ocean
const torch = ref({ land: '', sea: '' })
const box = ref<HTMLElement>()
let pointer: Point | undefined
let frame = 0
function shine() {
  frame = 0
  const el = box.value
  if (!el || !pointer) return
  const rect = el.getBoundingClientRect()
  const x = ((pointer[0] - rect.left) / rect.width) * map.width
  const y = ((pointer[1] - rect.top) / rect.height) * map.height
  torch.value = { land: lamps(near(ground, [x, y], 60)), sea: lamps(near(sea, [x, y], 60)) }
}
function onMove(event: PointerEvent) {
  if (event.pointerType === 'touch') return
  pointer = [event.clientX, event.clientY]
  frame ||= requestAnimationFrame(shine)
}
function onLeave() {
  pointer = undefined
  torch.value = { land: '', sea: '' }
  peek.value = undefined
}

// the routes draw themselves once the map is on screen, a plane flying each in turn
const drawn = ref(0)
const plane = ref<{ x: number; y: number; angle: number }>()
const outPath = ref<SVGPathElement>()
const backPath = ref<SVGPathElement>()
const FLIGHT_MS = 1600
let observer: IntersectionObserver | undefined
let flight = 0

function fly(start: number) {
  const elapsed = performance.now() - start
  const p = Math.min(2, elapsed / FLIGHT_MS)
  drawn.value = p
  const path = p < 1 ? outPath.value : backPath.value
  const along = p < 1 ? p : p - 1
  if (path?.getTotalLength && p < 2) {
    const length = path.getTotalLength()
    const here = path.getPointAtLength(along * length)
    const ahead = path.getPointAtLength(Math.min(length, along * length + 2))
    plane.value = {
      x: here.x,
      y: here.y,
      angle: (Math.atan2(ahead.y - here.y, ahead.x - here.x) * 180) / Math.PI,
    }
  }
  if (p < 2) flight = requestAnimationFrame(() => fly(start))
  else plane.value = undefined
}

onMounted(() => {
  const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  if (still || typeof IntersectionObserver === 'undefined') {
    drawn.value = 2
    return
  }
  observer = new IntersectionObserver(
    ([entry]) => {
      if (!entry?.isIntersecting) return
      observer?.disconnect()
      fly(performance.now())
    },
    { threshold: 0.4 },
  )
  if (box.value) observer.observe(box.value)
})
onBeforeUnmount(() => {
  observer?.disconnect()
  cancelAnimationFrame(frame)
  cancelAnimationFrame(flight)
})

const pct = ([x, y]: Point) => ({
  left: `${(x / map.width) * 100}%`,
  top: `${(y / map.height) * 100}%`,
})
</script>

<template>
  <div class="routes">
    <div
      ref="box"
      class="routes__map"
      :class="{ [`is-${active}`]: active }"
      @pointermove="onMove"
      @pointerleave="onLeave"
    >
      <svg :viewBox="`0 0 ${map.width} ${map.height}`" aria-hidden="true">
        <path class="routes__sea" :d="water" :stroke-width="map.step * 0.3" />
        <path class="routes__land" :d="land" :stroke-width="map.step * 0.5" />
        <path class="routes__torch-sea" :d="torch.sea" :stroke-width="map.step * 0.3" />
        <path class="routes__torch" :d="torch.land" :stroke-width="map.step * 0.5" />
        <path class="routes__region" :d="region" :stroke-width="map.step * 0.55" />
        <path
          ref="outPath"
          class="routes__arc routes__arc--out"
          :d="OUT.d"
          pathLength="1"
          :stroke-dashoffset="1 - Math.min(1, drawn)"
        />
        <path
          ref="backPath"
          class="routes__arc routes__arc--back"
          :d="BACK.d"
          pathLength="1"
          :stroke-dashoffset="1 - Math.max(0, Math.min(1, drawn - 1))"
        />
        <g
          v-if="plane"
          class="routes__plane"
          :transform="`translate(${plane.x} ${plane.y}) rotate(${plane.angle})`"
        >
          <path
            d="M11 0C11-.8 10-1.2 8-1.2L3-1.2-2-9-4-9-1.5-1.2-7-1.2-9-4.5-10.5-4.5-9.5 0-10.5 4.5-9 4.5-7 1.2-1.5 1.2-4 9-2 9 3 1.2 8 1.2C10 1.2 11 .8 11 0Z"
          />
        </g>
      </svg>

      <!-- the two stops are real buttons: a click, tap or focus pins what happened there,
           pointing previews it -->
      <button
        v-for="stop in ['br', 'pt'] as const"
        :key="stop"
        type="button"
        class="routes__stop"
        :class="[`routes__stop--${stop}`, { 'is-on': active === stop }]"
        :style="pct(stop === 'br' ? BR : PT)"
        :aria-pressed="pinned === stop"
        @pointerenter="preview(stop, $event)"
        @pointerleave="preview(undefined, $event)"
        @focus="pin(stop)"
        @click="pin(stop)"
      >
        <span class="routes__pin" aria-hidden="true" />
        <span class="routes__name">{{ t(`map.${stop}`) }}</span>
      </button>

      <p class="routes__flight routes__flight--out" :style="pct(OUT.mid)" aria-hidden="true">
        {{ t('map.out', { year: outYear }) }}
      </p>
      <p class="routes__flight routes__flight--back" :style="pct(BACK.mid)" aria-hidden="true">
        {{ t('map.back', { year: backYear }) }}
      </p>
    </div>

    <div class="routes__card" aria-live="polite">
      <template v-if="active">
        <p class="routes__where">{{ t(`map.${active}`) }}</p>
        <ol class="routes__stages">
          <li v-for="stage in stages[active]" :key="stage.from">
            <span class="routes__when">{{
              formatRange(stage.from, stage.current ? undefined : stage.to)
            }}</span>
            <span class="routes__what">{{ tr(stage, 'title') }}</span>
            <span class="routes__place">{{ stage.place.replace(', Portugal', '') }}</span>
          </li>
        </ol>
      </template>
      <p v-else class="routes__hint">{{ t('map.hint') }}</p>
    </div>
  </div>
</template>

<style scoped>
.routes {
  display: grid;
  grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr);
  gap: var(--space-5);
  align-items: start;
}

.routes__map {
  position: relative;
  padding: var(--space-3);
  background: var(--board);
  border: 6px solid var(--steel);
  box-shadow:
    inset 0 0 0 2px var(--hinge),
    0 24px 48px -24px rgb(22 23 26 / 0.55);
}

svg {
  display: block;
  width: 100%;
  height: auto;
  overflow: visible;
}

.routes__sea,
.routes__land,
.routes__torch-sea,
.routes__torch,
.routes__region {
  fill: none;
  stroke-linecap: round;
}

.routes__land {
  stroke: var(--lamp-off);
}

/* the sea is lamps too, dimmer and smaller, so the torch lights the ocean as well */
.routes__sea {
  stroke: var(--lamp-off);
  opacity: 0.35;
}

.routes__torch-sea {
  stroke: var(--steel);
}

.routes__torch {
  stroke: var(--letter-dim);
}

.routes__region {
  stroke: var(--amber);
  filter: drop-shadow(0 0 3px var(--amber));
}

.routes__arc {
  fill: none;
  stroke: var(--letter);
  stroke-width: 2.5;
  stroke-dasharray: 1;
  stroke-linecap: round;
  transition:
    stroke 200ms var(--ease-out),
    opacity 200ms var(--ease-out);
}

/* the stop in focus lights the flights that touch it; the way out and back both do */
.is-br .routes__arc,
.is-pt .routes__arc {
  stroke: var(--amber);
}

.routes__plane path {
  fill: var(--amber);
  stroke: var(--dark-ink);
  stroke-width: 1;
}

.routes__stop {
  position: absolute;
  display: flex;
  align-items: center;
  gap: var(--space-2);
  min-height: 44px;
  padding: 0 var(--space-2);
  border: 0;
  background: transparent;
  color: var(--letter);
  font-family: var(--font-board);
  font-size: 0.9375rem;
  font-weight: 800;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  cursor: pointer;
  translate: calc(-1 * var(--space-2) - 7px) -50%;
}

/* the name sits on the side with room: inland for Brazil, out to sea for Portugal */
.routes__stop--pt {
  flex-direction: row-reverse;
  translate: calc(-100% + var(--space-2) + 7px) -50%;
}

.routes__pin {
  flex: none;
  width: 14px;
  height: 14px;
  border: 3px solid var(--board);
  border-radius: 50%;
  background: var(--amber);
  box-shadow: 0 0 0 2px var(--amber);
}

.routes__stop.is-on .routes__pin {
  animation: ping 1.2s var(--ease-out) infinite;
}

@keyframes ping {
  70% {
    box-shadow: 0 0 0 10px transparent;
  }
}

.routes__name {
  padding: 2px 6px;
  background: var(--board);
  white-space: nowrap;
}

@media (max-width: 600px) {
  .routes__stop,
  .routes__flight {
    font-size: 0.75rem;
  }
}

.routes__stop:focus-visible {
  outline-offset: 2px;
}

.routes__flight {
  position: absolute;
  color: var(--letter-dim);
  font-family: var(--font-board);
  font-size: 0.8125rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  pointer-events: none;
}

/* each label sits beside the middle of its curve, on the outside */
.routes__flight--out {
  translate: calc(-100% - 10px) -50%;
}

.routes__flight--back {
  translate: 10px -50%;
}

/* the map sets the height; the card fills it and scrolls if a stop has more to say,
   so pointing at a city never pushes the page down */
.routes__card {
  display: grid;
  align-content: start;
  gap: var(--space-3);
  height: 0;
  min-height: 100%;
  overflow-y: auto;
  padding: var(--space-5);
  background: var(--board);
  border: 6px solid var(--steel);
  color: var(--letter);
}

.routes__where {
  color: var(--amber);
  font-family: var(--font-board);
  font-size: 1.375rem;
  font-weight: 800;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}

.routes__stages {
  display: grid;
  gap: var(--space-2);
  margin: 0;
  padding: 0;
  list-style: none;
}

.routes__stages li {
  display: grid;
  gap: 2px;
  padding-bottom: var(--space-2);
  border-bottom: 2px solid var(--hinge);
}

.routes__when,
.routes__place {
  color: var(--letter-dim);
  font-size: 0.875rem;
}

.routes__when {
  font-family: var(--font-board);
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.routes__what {
  font-family: var(--font-board);
  font-size: 1.125rem;
  font-weight: 800;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}

.routes__hint {
  align-self: center;
  color: var(--letter-dim);
  font-family: var(--font-text);
  line-height: 1.5;
}

@media (max-width: 860px) {
  .routes {
    grid-template-columns: 1fr;
  }

  /* stacked, the card takes the room it needs */
  .routes__card {
    height: auto;
    min-height: 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  .routes__stop.is-on .routes__pin {
    animation: none;
  }
}
</style>
