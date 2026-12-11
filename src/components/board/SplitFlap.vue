<script lang="ts">
const SEEN_AT_ONCE = 400
const WAVE_STEP = 120

/** boards that scroll into view together turn one after another; shared by every flap */
let wave = { at: -Infinity, size: 0 }
function inWave() {
  const now = performance.now()
  if (now - wave.at > SEEN_AT_ONCE) wave = { at: now, size: 0 }
  return wave.size++ * WAVE_STEP
}
</script>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { flapClick } from '@/audio/flapSound'

export interface FlapSegment {
  text: string
  amber?: boolean
  /** greyed letters, e.g. work outside tech */
  dim?: boolean
  /** signal red, for something cancelled */
  red?: boolean
}

const props = withDefaults(
  defineProps<{
    segments: FlapSegment[]
    /** spin the letters into place; off renders them settled */
    animate?: boolean
    /** start spinning on mount, or only once the board scrolls into view */
    when?: 'mount' | 'visible'
    /** extra wait before the first flip, to stagger rows */
    delay?: number
  }>(),
  { animate: true, when: 'mount', delay: 0 },
)

const root = ref<HTMLElement>()
let observer: IntersectionObserver | undefined

interface Cell {
  char: string
  amber: boolean
  dim: boolean
  red: boolean
  shown: string
  falling: string | null
  /** turning, or resting after a stir: the pointer leaves it alone till then */
  busy: boolean
}

const ALPHABET = ' ABCDEFGHIJKLMNOPQRSTUVWXYZÁÂÃÉÊÍÓÔÕÚÇ0123456789#+·-.:'
const FLIP_MS = 70
const STEP_MS = 75

const cells = ref<Cell[]>([])
let timers: ReturnType<typeof setTimeout>[] = []

function clearTimers() {
  timers.forEach(clearTimeout)
  timers = []
}

function later(fn: () => void, ms: number) {
  timers.push(setTimeout(fn, ms))
}

function spin(cell: Cell, index: number, short = false, wait = props.delay) {
  const target = ALPHABET.indexOf(cell.char)
  // later letters travel a little further, so the word settles left to right
  const steps = short ? 3 : 6 + ((index * 3) % 9)
  const start = (target - steps + ALPHABET.length * 3) % ALPHABET.length
  // a board seen on scroll keeps its real words while it waits its turn
  const keep = props.when === 'visible'
  if (!keep) cell.shown = ALPHABET[start] ?? cell.char
  let k = keep ? -1 : 0
  const tick = () => {
    k++
    const next = k >= steps ? cell.char : (ALPHABET[(start + k) % ALPHABET.length] ?? cell.char)
    cell.falling = cell.shown
    flapClick()
    cell.shown = next
    later(() => (cell.falling = null), FLIP_MS)
    if (k < steps) later(tick, STEP_MS)
  }
  const start0 = (short ? 0 : 200 + wait) + index * 40
  hold(cell, start0 + steps * STEP_MS)
  later(tick, start0)
}

// timed by the same timers as the flips, so a cleared board never stays locked
function hold(cell: Cell, ms: number) {
  cell.busy = true
  later(() => (cell.busy = false), ms)
}

// a pointer passing over the board stirs the letters near it: two random letters, then home
const STIR_LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
const STIR_REST = 500
const randomLetter = () => STIR_LETTERS[Math.floor(Math.random() * STIR_LETTERS.length)]!

function scatter(cell: Cell, wait: number) {
  if (cell.char === ' ' || cell.busy) return
  const flips = [randomLetter(), randomLetter(), cell.char]
  hold(cell, wait + flips.length * STEP_MS + STIR_REST)
  flips.forEach((letter, k) =>
    later(
      () => {
        cell.falling = cell.shown
        flapClick()
        cell.shown = letter
        later(() => (cell.falling = null), FLIP_MS)
      },
      wait + k * STEP_MS,
    ),
  )
}

/** turns the letters within reach of a point on the screen; the nearest go first */
// works even on a board that skipped its intro: the visitor asked for this one
function stir(x: number, y: number, reach: number) {
  root.value?.querySelectorAll<HTMLElement>('.flap').forEach((el) => {
    const box = el.getBoundingClientRect()
    const distance = Math.hypot(box.left + box.width / 2 - x, box.top + box.height / 2 - y)
    const cell = cells.value[Number(el.dataset.i)]
    if (cell && distance < reach) scatter(cell, Math.round((distance / reach) * 90))
  })
}
/** every letter turns once, left to right */
function shuffle() {
  cells.value.forEach((cell, i) => scatter(cell, i * 30))
}
defineExpose({ stir, shuffle })

function settled(): Cell[] {
  const next: Cell[] = []
  for (const segment of props.segments) {
    for (const char of segment.text.toUpperCase()) {
      next.push({
        char,
        amber: !!segment.amber,
        dim: !!segment.dim,
        red: !!segment.red,
        shown: char,
        falling: null,
        busy: false,
      })
    }
    next.push({
      char: ' ',
      amber: false,
      dim: false,
      red: false,
      shown: ' ',
      falling: null,
      busy: false,
    })
  }
  return next
}

// words never break across lines; the gap between them is one cell wide.
// a lone separator like "·" or "+" rides with the next word (-1 marks the gap inside)
const words = computed(() => {
  const list: number[][] = [[]]
  cells.value.forEach((cell, i) => {
    if (cell.char === ' ') list.push([])
    else list[list.length - 1]!.push(i)
  })
  const grouped: number[][] = []
  let carry: number[] = []
  for (const word of list.filter((w) => w.length)) {
    const symbolOnly = word.every((i) => !/[\p{L}\p{N}]/u.test(cells.value[i]!.char))
    if (symbolOnly) carry = [...carry, ...word, -1]
    else {
      grouped.push([...carry, ...word])
      carry = []
    }
  }
  if (carry.length) grouped.push(carry.slice(0, -1))
  return grouped
})

function play(wait = props.delay) {
  clearTimers()
  cells.value.forEach((cell) => (cell.busy = false))
  // the letters are already in place from the first render; rebuilding them would
  // redraw the whole word for nothing
  const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  if (!props.animate || reduce) return
  cells.value.forEach((cell, i) => {
    if (cell.char !== ' ') spin(cell, i, false, wait)
  })
}

// letters are in place from the first render; the spin starts once mounted or seen
cells.value = settled()
onMounted(() => {
  if (props.when === 'mount' || !('IntersectionObserver' in window)) return play()
  const mountedAt = performance.now()
  observer = new IntersectionObserver(
    ([entry]) => {
      if (!entry?.isIntersecting) return
      observer?.disconnect()
      // on screen from the start, the planned stagger holds; reached by scrolling,
      // it turns with the others that came into view with it
      play(performance.now() - mountedAt < SEEN_AT_ONCE ? props.delay : inWave())
    },
    { threshold: 0.6 },
  )
  if (root.value) observer.observe(root.value)
})
// on a change only the letters that differ flip, like a clock turning its minute
function update() {
  const before = cells.value
  clearTimers()
  cells.value = settled()
  const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  if (!props.animate || reduce) return
  let order = 0
  cells.value.forEach((cell, i) => {
    if (cell.char !== ' ' && cell.char !== before[i]?.char) spin(cell, order++, true)
  })
}

watch(() => props.segments.map((s) => s.text).join('|'), update)
onBeforeUnmount(() => {
  clearTimers()
  observer?.disconnect()
})
</script>

<template>
  <span ref="root" class="flaps">
    <span class="sr-only">{{ segments.map((s) => s.text).join(' ') }}</span>
    <span class="flaps__row" aria-hidden="true">
      <span v-for="(word, w) in words" :key="w" class="flaps__word">
        <template v-for="(i, n) in word" :key="i < 0 ? `gap-${n}` : i">
          <span v-if="i < 0" class="flaps__gap" />
          <!-- one element per letter: the CSS draws both halves from its two data values -->
          <span
            v-else
            class="flap"
            :class="{
              'is-amber': cells[i]!.amber,
              'is-dim': cells[i]!.dim,
              'is-red': cells[i]!.red,
            }"
            :data-i="i"
            :data-top="cells[i]!.shown"
            :data-bottom="cells[i]!.falling ?? cells[i]!.shown"
            ><span v-if="cells[i]!.falling" class="flap__fall" :data-c="cells[i]!.falling"
          /></span>
        </template>
      </span>
    </span>
  </span>
</template>

<style scoped>
.flaps {
  display: block;
}

.flaps__row {
  display: flex;
  flex-wrap: wrap;
  gap: calc(var(--cell, 64px) * 0.16) calc(var(--cell, 64px) * 1.06);
}

.flaps__word {
  display: flex;
  gap: calc(var(--cell, 64px) * 0.06);
}

/* the space inside a word group, as wide as the space between words */
.flaps__gap {
  width: calc(var(--cell, 64px) * 0.88);
}

.flap {
  --round: calc(var(--cell, 64px) * 0.05);
  position: relative;
  width: var(--cell, 64px);
  height: calc(var(--cell, 64px) * 1.42);
  font-family: var(--font-board);
  font-size: calc(var(--cell, 64px) * 1.18);
  font-weight: 800;
  line-height: 1;
  color: var(--letter);
  perspective: calc(var(--cell, 64px) * 5);
}

.flap.is-amber {
  color: var(--amber);
}

.flap.is-dim {
  color: var(--letter-dim);
}

.flap.is-red {
  color: var(--signal-red);
}

/* both halves are the whole letter, centred, each cut to its own half: the top in
   the flap colour, the bottom darker with the hinge line across its edge.
   the letter is drawn, not written: the page text keeps the word once (in .sr-only),
   so search engines and copy-paste never read every letter twice */
.flap::before,
.flap::after,
.flap__fall {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.flap::before {
  content: attr(data-top);
  background: var(--flap);
  clip-path: inset(0 0 50% 0 round var(--round) var(--round) 0 0);
}

.flap::after {
  content: attr(data-bottom);
  background:
    linear-gradient(var(--hinge), var(--hinge)) 0 50% / 100% 1px no-repeat,
    var(--flap-dark);
  clip-path: inset(50% 0 0 0 round 0 0 var(--round) var(--round));
}

/* the old letter's top half folding down over the hinge */
.flap__fall {
  z-index: 1;
  background: var(--flap);
  clip-path: inset(0 0 50% 0 round var(--round) var(--round) 0 0);
  backface-visibility: hidden;
  animation: fall 70ms ease-in forwards;
}

.flap__fall::before {
  content: attr(data-c);
}

/* paper gets the words once, as plain text, instead of the drawn letters */
@media print {
  .flaps__row {
    display: none;
  }

  .flaps .sr-only {
    position: static;
    width: auto;
    height: auto;
    overflow: visible;
    clip-path: none;
    white-space: normal;
  }
}

@keyframes fall {
  to {
    transform: rotateX(-90deg);
  }
}
</style>
