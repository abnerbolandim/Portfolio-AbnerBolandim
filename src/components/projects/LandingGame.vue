<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { t } from '@/i18n'
import { rattle } from '@/audio/flapSound'
import { earn } from '@/utils/miles'
import {
  FIELD,
  GROUND,
  RUNWAY,
  SOFT,
  outcome,
  score,
  step,
  takeOff,
  type Outcome,
  type Plane,
} from '@/utils/landing'

const BEST_KEY = 'landing-best'

const canvas = ref<HTMLCanvasElement>()
const state = ref<'ready' | 'flying' | Outcome>('ready')
const points = ref(0)
const best = ref(loadBest())
const newBest = ref(false)

let plane: Plane = takeOff()
let trail: { x: number; y: number }[] = []
let holding = false
let frame = 0
let last = 0
let colors: Record<string, string> = {}

function loadBest() {
  try {
    return Number(localStorage.getItem(BEST_KEY)) || 0
  } catch {
    return 0
  }
}

// the board's own colours, read once, so the game follows day and night
function readColors() {
  const css = getComputedStyle(document.documentElement)
  const get = (name: string) => css.getPropertyValue(name).trim()
  colors = {
    board: get('--board') || '#16171a',
    flap: get('--flap') || '#26282c',
    hinge: get('--hinge') || '#000',
    letter: get('--letter') || '#f4f1ea',
    dim: get('--letter-dim') || '#9a9da3',
    amber: get('--amber') || '#f5a623',
    red: get('--signal-red') || '#e5484d',
    font: get('--font-board') || 'sans-serif',
  }
}

function draw() {
  const ctx = canvas.value?.getContext('2d')
  if (!ctx) return
  const { width, height } = FIELD
  ctx.setTransform(canvas.value!.width / width, 0, 0, canvas.value!.height / height, 0, 0)

  ctx.fillStyle = colors.board!
  ctx.fillRect(0, 0, width, height)

  // the ground, the runway and its centre line
  ctx.fillStyle = colors.flap!
  ctx.fillRect(0, GROUND, width, height - GROUND)
  ctx.fillStyle = colors.hinge!
  ctx.fillRect(RUNWAY.from, GROUND, RUNWAY.to - RUNWAY.from, 10)
  ctx.fillStyle = colors.dim!
  for (let x = RUNWAY.from + 10; x < RUNWAY.to - 10; x += 26) ctx.fillRect(x, GROUND + 4, 14, 2)
  // the aiming mark, where a perfect landing touches down
  ctx.fillStyle = colors.amber!
  ctx.fillRect(RUNWAY.aim - 14, GROUND + 1, 6, 8)
  ctx.fillRect(RUNWAY.aim + 8, GROUND + 1, 6, 8)
  // runway lights at both ends
  for (const x of [RUNWAY.from, RUNWAY.to]) {
    ctx.beginPath()
    ctx.arc(x, GROUND - 3, 3, 0, Math.PI * 2)
    ctx.fill()
  }

  // the path flown so far, a dotted line
  ctx.fillStyle = colors.dim!
  for (const dot of trail) ctx.fillRect(dot.x, dot.y - 5, 2, 2)

  drawPlane(ctx)

  // the readouts in the corners
  // on a narrow screen the field shrinks, so the readouts grow to stay legible
  const size = Math.max(15, (16 * width) / (canvas.value!.clientWidth || width))
  ctx.font = `700 ${size}px ${colors.font}`
  ctx.textBaseline = 'top'
  ctx.fillStyle = plane.vy > SOFT ? colors.red! : colors.amber!
  ctx.fillText(`V/S ${Math.max(0, Math.round(plane.vy))}`, 14, 12)
  ctx.fillStyle = colors.dim!
  ctx.textAlign = 'right'
  ctx.fillText(
    `${t('game.best').toUpperCase()} ${String(best.value).padStart(4, '0')}`,
    width - 14,
    12,
  )
  ctx.textAlign = 'left'
}

function drawPlane(ctx: CanvasRenderingContext2D) {
  ctx.save()
  // the wheels sit at plane.y; the nose points along the flight path
  ctx.translate(plane.x, plane.y - 7)
  ctx.rotate(Math.atan2(plane.vy, 95) * 0.6)
  ctx.fillStyle = colors.letter!
  ctx.beginPath()
  ctx.roundRect(-20, -4, 40, 8, 4)
  ctx.fill()
  // tail fin and wing
  ctx.beginPath()
  ctx.moveTo(-20, -2)
  ctx.lineTo(-25, -13)
  ctx.lineTo(-15, -3)
  ctx.fill()
  ctx.fillStyle = colors.dim!
  ctx.fillRect(-6, 0, 14, 3)
  // a lit window line, amber like the board
  ctx.fillStyle = colors.amber!
  ctx.fillRect(-12, -2, 22, 1.5)
  ctx.restore()
}

function tick(now: number) {
  const dt = Math.min(0.05, (now - last) / 1000)
  last = now
  plane = step(plane, dt, holding)
  if (trail.length === 0 || plane.x - trail[trail.length - 1]!.x > 12)
    trail.push({ x: plane.x, y: plane.y })
  const result = outcome(plane)
  if (result) {
    if (result === 'landed') plane = { ...plane, y: GROUND }
    land(result)
  }
  draw()
  if (!result) frame = requestAnimationFrame(tick)
}

function land(result: Outcome) {
  state.value = result
  holding = false
  if (result !== 'landed') return
  points.value = score(plane)
  newBest.value = points.value > best.value
  if (newBest.value) {
    best.value = points.value
    try {
      localStorage.setItem(BEST_KEY, String(best.value))
    } catch {
      // the record just won't be kept
    }
  }
  rattle(8)
  earn('game')
}

function start() {
  cancelAnimationFrame(frame)
  readColors()
  plane = takeOff()
  trail = []
  holding = false
  newBest.value = false
  state.value = 'flying'
  last = performance.now()
  frame = requestAnimationFrame(tick)
  canvas.value?.focus({ preventScroll: true })
}

// space or the up arrow hold the plane up, but only while it flies
function onKey(event: KeyboardEvent) {
  if (state.value !== 'flying' || (event.key !== ' ' && event.key !== 'ArrowUp')) return
  event.preventDefault()
  holding = event.type === 'keydown'
}
const press = () => (holding = state.value === 'flying')
const release = () => (holding = false)

onMounted(() => {
  readColors()
  draw()
  document.addEventListener('keydown', onKey)
  document.addEventListener('keyup', onKey)
})
onBeforeUnmount(() => {
  cancelAnimationFrame(frame)
  document.removeEventListener('keydown', onKey)
  document.removeEventListener('keyup', onKey)
})
</script>

<template>
  <section class="game" aria-labelledby="game-title">
    <h2 id="game-title" class="game__title">{{ t('game.title') }}</h2>
    <p class="game__help">{{ t('game.help') }}</p>

    <div class="game__screen">
      <canvas
        ref="canvas"
        class="game__canvas"
        :width="FIELD.width * 2"
        :height="FIELD.height * 2"
        tabindex="-1"
        role="img"
        :aria-label="t('game.label')"
        @pointerdown.prevent="press"
        @pointerup="release"
        @pointercancel="release"
        @pointerleave="release"
        @contextmenu.prevent
      />

      <div v-if="state !== 'flying'" class="game__panel">
        <p v-if="state === 'landed'" class="game__result is-good">
          {{ t('game.landed') }} <span>{{ points }} {{ t('game.points') }}</span>
          <strong v-if="newBest">{{ t('game.newBest') }}</strong>
        </p>
        <p v-else-if="state !== 'ready'" class="game__result is-bad">{{ t(`game.${state}`) }}</p>
        <button type="button" class="sign sign--amber" @click="start">
          {{ state === 'ready' ? t('game.start') : t('game.again') }}
        </button>
      </div>
    </div>

    <p class="sr-only" aria-live="polite">
      {{
        state === 'landed'
          ? `${t('game.landed')} ${points} ${t('game.points')}`
          : state === 'flying' || state === 'ready'
            ? ''
            : t(`game.${state}`)
      }}
    </p>
  </section>
</template>

<style scoped>
.game {
  display: grid;
  gap: var(--space-3);
  margin-top: var(--space-8);
}

.game__title {
  font-family: var(--font-board);
  font-size: 1.5rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.game__help {
  color: var(--ink-soft);
}

.game__screen {
  position: relative;
  border: 6px solid var(--steel);
  box-shadow:
    inset 0 0 0 2px var(--hinge),
    0 24px 48px -24px rgb(22 23 26 / 0.55);
}

/* holding a finger on the field must not scroll or select the page */
.game__canvas {
  display: block;
  width: 100%;
  height: auto;
  aspect-ratio: 640 / 300;
  touch-action: none;
  user-select: none;
  -webkit-user-select: none;
  -webkit-touch-callout: none;
  cursor: pointer;
}

/* focus only moves here so the space bar flies the plane; no ring needed */
.game__canvas:focus,
.game__canvas:focus-visible {
  outline: none;
  box-shadow: none;
}

.game__panel {
  position: absolute;
  inset: 0;
  display: grid;
  place-content: center;
  justify-items: center;
  gap: var(--space-3);
  padding: var(--space-4);
  background: rgb(22 23 26 / 0.55);
  text-align: center;
}

.game__result {
  display: grid;
  gap: var(--space-1);
  font-family: var(--font-board);
  font-size: clamp(1.125rem, 3vw, 1.5rem);
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.game__result.is-good {
  color: var(--amber);
}

.game__result.is-good span {
  color: var(--letter);
}

.game__result.is-bad {
  color: var(--letter);
}

.game__result strong {
  color: var(--amber);
  font-size: 0.875em;
}
</style>
