<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { t } from '@/i18n'
import { deniedBuzz, rattle } from '@/audio/flapSound'
import SplitFlap from '@/components/board/SplitFlap.vue'
import { earn } from '@/utils/miles'
import {
  RANK_SIZE,
  addToRanking,
  cleanInitials,
  loadRanking,
  isRude,
  makesRanking,
  saveRanking,
} from '@/utils/ranking'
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

// the top five board, and the pilot signing it after a good landing
const PILOT_KEY = 'landing-pilot'
const ranking = ref(loadRanking())
// the record never sits below the top of the board
best.value = Math.max(best.value, ranking.value[0]?.points ?? 0)
const signing = ref(false)
const initials = ref(loadPilot())
const fresh = ref<number>()
const initialsInput = ref<HTMLInputElement>()

function loadPilot() {
  try {
    return cleanInitials(localStorage.getItem(PILOT_KEY) ?? '')
  } catch {
    return ''
  }
}

// every line of the board is five rows tall, empty ones wait with dashes
const rows = computed(() =>
  Array.from({ length: RANK_SIZE }, (_, i) => {
    const entry = ranking.value[i]
    const place = String(i + 1).padStart(2, '0')
    return {
      key: entry ? `${entry.at}` : `empty-${i}`,
      place: i + 1,
      isFresh: !!entry && entry.at === fresh.value,
      segments: entry
        ? [
            { text: place, dim: true },
            { text: entry.initials, amber: entry.at === fresh.value },
            { text: String(entry.points).padStart(4, '0') },
          ]
        : [
            { text: place, dim: true },
            { text: '---', dim: true },
            { text: '----', dim: true },
          ],
    }
  }),
)

// a typed symbol leaves the cleaned value unchanged, so the field is set by hand too
function typeInitials(event: Event) {
  const field = event.target as HTMLInputElement
  initials.value = cleanInitials(field.value)
  field.value = initials.value
  // typing again calls security off
  rude.value = undefined
  denied.value = false
  clearTimeout(confiscate)
}

// which of the funny refusals is showing, when the initials are not allowed
const rude = ref<1 | 2 | 3>()
// airport security: the field shakes, a stamp lands on it, the letters are taken away
const denied = ref(false)
const denials = ref(0)
let confiscate: ReturnType<typeof setTimeout> | undefined

let lastJoke = 0
/** how long security holds the field before handing it back, empty */
const HOLD_MS = 5000

function deny() {
  // a different joke from the last one, so trying again still gets a laugh
  const pick = (Math.floor(Math.random() * 3) + 1) as 1 | 2 | 3
  rude.value = pick === lastJoke ? (((pick % 3) + 1) as 1 | 2 | 3) : pick
  lastJoke = rude.value
  denials.value++
  deniedBuzz()
  // off and on again, so the shake runs every time
  denied.value = false
  requestAnimationFrame(() => (denied.value = true))
  clearTimeout(confiscate)
  // the field stays locked while the alert reads, then comes back empty
  confiscate = setTimeout(() => {
    rude.value = undefined
    denied.value = false
    initials.value = ''
    if (initialsInput.value) initialsInput.value.value = ''
    initialsInput.value?.focus({ preventScroll: true })
  }, HOLD_MS)
}

function sign() {
  const name = cleanInitials(initials.value)
  if (!name) return
  if (isRude(name)) return deny()
  const entry = { initials: name, points: points.value, at: Date.now() }
  ranking.value = addToRanking(ranking.value, entry)
  saveRanking(ranking.value)
  fresh.value = entry.at
  signing.value = false
  try {
    localStorage.setItem(PILOT_KEY, name)
  } catch {
    // next time they type it again
  }
  earn('rank')
}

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
  if (makesRanking(ranking.value, points.value)) {
    signing.value = true
    void nextTick(() => {
      initialsInput.value?.focus({ preventScroll: true })
      initialsInput.value?.select()
    })
  }
}

function start() {
  cancelAnimationFrame(frame)
  readColors()
  plane = takeOff()
  trail = []
  holding = false
  newBest.value = false
  signing.value = false
  fresh.value = undefined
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
  clearTimeout(confiscate)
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

    <!-- a good landing signs the board; under the screen so it fits on a phone -->
    <form v-if="signing" class="game__sign" @submit.prevent="sign">
      <label for="pilot" class="game__sign-label">{{ t('game.sign') }}</label>
      <div class="game__sign-row" :class="{ 'is-denied': denied }">
        <input
          id="pilot"
          ref="initialsInput"
          class="game__initials"
          :value="initials"
          maxlength="3"
          autocomplete="off"
          autocapitalize="characters"
          spellcheck="false"
          enterkeyhint="done"
          placeholder="ABC"
          :readonly="!!rude"
          @input="typeInitials"
        />
        <button type="submit" class="sign sign--amber" :disabled="!initials || !!rude">
          {{ t('game.save') }}
        </button>
        <!-- a new stamp each time, so it slams down again -->
        <Transition name="security">
          <span v-if="rude" :key="denials" class="game__stamp" aria-hidden="true">{{
            t(`game.stamp${rude}`)
          }}</span>
        </Transition>
      </div>
      <Transition name="security">
        <div v-if="rude" :key="denials" class="security" role="alert">
          <span class="security__siren" aria-hidden="true" />
          <p>
            <strong class="security__title">{{ t('game.security') }}</strong>
            {{ t(`game.rude${rude}`) }}
          </p>
        </div>
      </Transition>
    </form>

    <section class="board" aria-labelledby="board-title">
      <h3 id="board-title" class="board__title">{{ t('game.board') }}</h3>
      <ol class="board__list">
        <li
          v-for="row in rows"
          :key="row.key"
          class="board__row"
          :class="{ 'is-fresh': row.isFresh }"
        >
          <!-- one flap block per column, so short initials keep the points in line -->
          <SplitFlap
            v-for="(segment, c) in row.segments"
            :key="c"
            class="board__cell"
            :segments="[segment]"
            when="visible"
            :delay="row.place * 90 + c * 60"
          />
        </li>
      </ol>
      <p class="board__note">{{ t('game.boardNote') }}</p>
    </section>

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

.game__sign {
  display: grid;
  gap: var(--space-2);
  padding: var(--space-4);
  background: var(--board);
  border-left: 6px solid var(--amber);
  animation: sign-in 240ms var(--ease-out);
}

.game__sign-label {
  color: var(--amber);
  font-family: var(--font-board);
  font-size: 1.125rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.game__sign-row {
  position: relative;
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-3);
}

/* three letters on a flap-dark plate, typed big */
.game__initials {
  width: 7ch;
  min-height: 52px;
  padding: 0 var(--space-3);
  border: 2px solid var(--steel);
  background: var(--flap);
  color: var(--letter);
  font-family: var(--font-board);
  font-size: 1.75rem;
  font-weight: 800;
  letter-spacing: 0.3em;
  text-transform: uppercase;
}

/* "ABC" shows the shape of the answer, faint until typed over */
.game__initials::placeholder {
  color: var(--letter-dim);
  opacity: 0.45;
}

.game__initials:focus-visible {
  outline: 3px solid var(--amber);
  outline-offset: 2px;
}

.game__sign .sign:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

/* security: the field shakes its head, the border goes red */
.game__sign-row.is-denied .game__initials {
  border-color: var(--signal-red);
  animation: head-shake 420ms var(--ease-out);
}

@keyframes head-shake {
  15% {
    transform: translateX(-8px);
  }
  35% {
    transform: translateX(7px);
  }
  55% {
    transform: translateX(-5px);
  }
  75% {
    transform: translateX(3px);
  }
}

/* the stamp slams down across the letters, a little crooked */
.game__stamp {
  position: absolute;
  top: 50%;
  left: 0;
  padding: 2px var(--space-3);
  border: 3px solid var(--signal-red);
  background: rgb(22 23 26 / 0.88);
  color: var(--signal-red);
  font-family: var(--font-board);
  font-size: 1.25rem;
  font-weight: 800;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  white-space: nowrap;
  pointer-events: none;
  transform: translateY(-50%) rotate(-7deg);
  animation: stamp-slam 220ms var(--ease-out) 120ms both;
}

@keyframes stamp-slam {
  from {
    opacity: 0;
    transform: translateY(-50%) rotate(-7deg) scale(1.9);
  }
}

/* the security desk's note, with its siren blinking a few times */
.security {
  display: flex;
  align-items: flex-start;
  gap: var(--space-3);
  padding: var(--space-3) var(--space-4);
  border: 2px solid var(--signal-red);
  background: rgb(229 72 77 / 0.12);
  color: var(--letter);
  animation: security-in 260ms var(--ease-out) 200ms both;
}

.security__siren {
  flex-shrink: 0;
  width: 14px;
  height: 14px;
  margin-top: 4px;
  border-radius: 50%;
  background: var(--signal-red);
  box-shadow: 0 0 12px var(--signal-red);
  animation: siren 500ms steps(1, end) 6;
}

.security__title {
  display: block;
  color: var(--signal-red);
  font-family: var(--font-board);
  font-size: 0.875rem;
  letter-spacing: 0.2em;
  text-transform: uppercase;
}

/* after the hold, the stamp and the note fade away together */
.security-leave-active {
  animation: none;
  transition: opacity 320ms var(--ease-out);
}

.security-leave-to {
  opacity: 0;
}

@keyframes security-in {
  from {
    opacity: 0;
    transform: translateY(-8px);
  }
}

@keyframes siren {
  50% {
    opacity: 0.2;
    box-shadow: none;
  }
}

@keyframes sign-in {
  from {
    opacity: 0;
    transform: translateY(-6px);
  }
}

/* the top five, a small departures board of its own */
.board {
  --cell: clamp(18px, 5.2vw, 30px);
  justify-self: start;
  display: grid;
  gap: var(--space-2);
  max-width: 100%;
  margin-top: var(--space-3);
  padding: var(--space-4);
  background: var(--board);
  border: 6px solid var(--steel);
  box-shadow: inset 0 0 0 2px var(--hinge);
}

.board__title {
  color: var(--letter);
  font-family: var(--font-board);
  font-size: 1rem;
  font-weight: 700;
  letter-spacing: 0.2em;
  text-transform: uppercase;
}

.board__list {
  display: grid;
  gap: 6px;
  margin: 0;
  padding: 0;
  list-style: none;
}

/* the rows share the list's columns, the points flush right */
.board__list {
  grid-template-columns: auto auto auto;
  column-gap: calc(var(--cell) * 0.8);
}

.board__row {
  display: grid;
  grid-template-columns: subgrid;
  grid-column: 1 / -1;
  align-items: center;
}

.board__cell:last-child {
  justify-self: end;
}

.board__row.is-fresh {
  outline: 2px solid var(--amber);
  outline-offset: 3px;
}

.board__note {
  color: var(--letter-dim);
  font-size: 0.875rem;
}

@media (prefers-reduced-motion: reduce) {
  .game__sign,
  .game__stamp,
  .security {
    animation-name: sign-fade;
  }

  .game__sign-row.is-denied .game__initials,
  .security__siren {
    animation: none;
  }
}

@keyframes sign-fade {
  from {
    opacity: 0;
  }
}
</style>
