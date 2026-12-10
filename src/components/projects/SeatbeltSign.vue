<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { flapClick, seatbeltDing } from '@/audio/flapSound'
import { t } from '@/i18n'
import { earn } from '@/utils/miles'

/** true for the moment the board shakes; the page puts the shake on the board */
const bumpy = defineModel<boolean>('bumpy', { default: false })

const FIRST_BUMP = 5000
/** how long the sign stays lit waiting for the belt */
const LIT_FOR = 6000
const SHAKE_FOR = 2600
/** an ignored sign gives up after a few bumps, so the page calms down on its own */
const MAX_BUMPS = 6

const lit = ref(false)
const fastened = ref(false)
let bumps = 0
let timers: ReturnType<typeof setTimeout>[] = []

const later = (fn: () => void, ms: number) => timers.push(setTimeout(fn, ms))
// the next bump comes somewhere between 14 and 24 seconds later
const gap = () => 14_000 + Math.random() * 10_000

function bump() {
  if (fastened.value) return
  // nobody is looking at a hidden tab: wait for the next one
  if (document.hidden) return later(bump, gap())
  bumps++
  lit.value = true
  seatbeltDing()
  const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  if (!reduce) {
    bumpy.value = true
    later(() => (bumpy.value = false), SHAKE_FOR)
  }
  later(() => (lit.value = false), LIT_FOR)
  if (bumps < MAX_BUMPS) later(bump, LIT_FOR + gap())
}

function fasten() {
  if (!lit.value) return
  fastened.value = true
  lit.value = false
  bumpy.value = false
  timers.forEach(clearTimeout)
  timers = []
  flapClick()
  earn('belt')
}

onMounted(() => later(bump, FIRST_BUMP))
onBeforeUnmount(() => timers.forEach(clearTimeout))
</script>

<template>
  <div class="belt-sign" :class="{ 'is-lit': lit, 'is-fastened': fastened }">
    <dt>{{ t('belt.label') }}</dt>
    <dd>
      <button type="button" class="belt-sign__lamp" :aria-disabled="!lit" @click="fasten">
        <!-- a buckle between two straps, the cabin pictogram -->
        <svg class="belt-sign__icon" viewBox="0 0 40 20" aria-hidden="true">
          <rect x="1" y="7" width="12" height="6" rx="1" />
          <rect x="27" y="7" width="12" height="6" rx="1" />
          <rect x="13" y="3" width="14" height="14" rx="3" fill="none" stroke-width="3" />
        </svg>
        <span>{{ fastened ? t('belt.fastened') : t('belt.sign') }}</span>
      </button>
      <span class="sr-only" aria-live="assertive">{{
        lit ? t('belt.alert') : fastened ? t('belt.fastened') : ''
      }}</span>
    </dd>
  </div>
</template>

<style scoped>
/* the same label as the other cells of the board's strip */
.belt-sign dt {
  color: var(--letter-dim);
  font-size: 0.8125rem;
  font-weight: 700;
  letter-spacing: 0.2em;
}

.belt-sign dd {
  margin: var(--space-1) 0 0;
}

.belt-sign__lamp {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  min-height: 44px;
  padding: var(--space-1) var(--space-3);
  border: 2px solid var(--hinge);
  background: var(--flap);
  color: var(--letter-dim);
  font-family: var(--font-board);
  font-size: 0.9375rem;
  font-weight: 800;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  cursor: default;
  opacity: 0.55;
  transition:
    background-color 200ms var(--ease-out),
    color 200ms var(--ease-out),
    opacity 200ms var(--ease-out);
}

.belt-sign__icon {
  width: 32px;
  height: 16px;
  flex-shrink: 0;
  fill: currentColor;
  stroke: currentColor;
}

/* lit: the lamp glows amber and asks to be pressed */
.is-lit .belt-sign__lamp {
  background: var(--amber);
  color: var(--dark-ink);
  opacity: 1;
  cursor: pointer;
  box-shadow: 0 0 18px color-mix(in srgb, var(--amber) 55%, transparent);
  animation: lamp-on 600ms steps(1, end);
}

.is-lit .belt-sign__lamp:active {
  transform: scale(0.97);
}

/* fastened: steady and calm, the flight goes on */
.is-fastened .belt-sign__lamp {
  color: var(--letter);
  opacity: 1;
}

/* the old lamps flicker twice before they hold */
@keyframes lamp-on {
  0%,
  34% {
    opacity: 0.55;
  }
  17%,
  50%,
  100% {
    opacity: 1;
  }
}

@media (prefers-reduced-motion: reduce) {
  .is-lit .belt-sign__lamp {
    animation: none;
  }
}
</style>
