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

const ALPHABET = ' ABCDEFGHIJKLMNOPQRSTUVWXYZÁÂÃÉÊÍÓÔÕÚÇ0123456789#+·-.:'
const FLIP_MS = 70
const STEP_MS = 75

interface Cell {
  char: string
  amber: boolean
  dim: boolean
  red: boolean
  shown: string
  falling: string | null
}

const cells = ref<Cell[]>([])
let timers: ReturnType<typeof setTimeout>[] = []

function clearTimers() {
  timers.forEach(clearTimeout)
  timers = []
}

function later(fn: () => void, ms: number) {
  timers.push(setTimeout(fn, ms))
}

function spin(cell: Cell, index: number, short = false) {
  const target = ALPHABET.indexOf(cell.char)
  // later letters travel a little further, so the word settles left to right
  const steps = short ? 3 : 6 + ((index * 3) % 9)
  const start = (target - steps + ALPHABET.length * 3) % ALPHABET.length
  cell.shown = ALPHABET[start] ?? cell.char
  let k = 0
  const tick = () => {
    k++
    const next = k >= steps ? cell.char : (ALPHABET[(start + k) % ALPHABET.length] ?? cell.char)
    cell.falling = cell.shown
    flapClick()
    cell.shown = next
    later(() => (cell.falling = null), FLIP_MS)
    if (k < steps) later(tick, STEP_MS)
  }
  later(tick, (short ? 0 : 200 + props.delay) + index * 40)
}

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
      })
    }
    next.push({ char: ' ', amber: false, dim: false, red: false, shown: ' ', falling: null })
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

function play() {
  clearTimers()
  cells.value = settled()
  const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  if (!props.animate || reduce) return
  cells.value.forEach((cell, i) => {
    if (cell.char !== ' ') spin(cell, i)
  })
}

// letters are in place from the first render; the spin starts once mounted or seen
cells.value = settled()
onMounted(() => {
  if (props.when === 'mount' || !('IntersectionObserver' in window)) return play()
  observer = new IntersectionObserver(
    ([entry]) => {
      if (!entry?.isIntersecting) return
      observer?.disconnect()
      play()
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
          <span
            v-else
            class="flap"
            :class="{
              'is-amber': cells[i]!.amber,
              'is-dim': cells[i]!.dim,
              'is-red': cells[i]!.red,
            }"
          >
            <span class="flap__half flap__top"><span :data-c="cells[i]!.shown" /></span>
            <span class="flap__half flap__bottom"
              ><span :data-c="cells[i]!.falling ?? cells[i]!.shown"
            /></span>
            <span v-if="cells[i]!.falling" class="flap__half flap__fall"
              ><span :data-c="cells[i]!.falling"
            /></span>
          </span>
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

.flap__half {
  position: absolute;
  left: 0;
  right: 0;
  height: 50%;
  overflow: hidden;
  display: flex;
  justify-content: center;
  background: var(--flap);
  border-radius: calc(var(--cell, 64px) * 0.05);
}

.flap__half > span {
  display: flex;
  align-items: center;
  height: 200%;
}

/* the letter is drawn, not written: the page text keeps the word once (in .sr-only),
   so search engines and copy-paste never read every letter twice */
.flap__half > span::before {
  content: attr(data-c);
}

.flap__top {
  top: 0;
  border-bottom: 1px solid var(--hinge);
}

.flap__bottom {
  bottom: 0;
  background: var(--flap-dark);
}

.flap__bottom > span {
  transform: translateY(-50%);
}

.flap__fall {
  top: 0;
  transform-origin: bottom;
  backface-visibility: hidden;
  animation: fall 70ms ease-in forwards;
}

@keyframes fall {
  to {
    transform: rotateX(-90deg);
  }
}
</style>
