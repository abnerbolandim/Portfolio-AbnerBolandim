<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref } from 'vue'
import { t } from '@/i18n'
import { scannerBeep } from '@/audio/flapSound'
import { materialOf, type Material } from '@/utils/xray'
import { earn } from '@/utils/miles'

const props = defineProps<{ technologies: string[] }>()

// the bag rides in, the beam sweeps across, and each item shows up as it is passed
const SWEEP_START = 400
const SWEEP = 1100

const state = ref<'idle' | 'scanning' | 'cleared'>('idle')
const run = ref(0)
let timer: ReturnType<typeof setTimeout> | undefined
onBeforeUnmount(() => clearTimeout(timer))

const items = computed(() =>
  props.technologies.map((name, i) => ({
    name,
    material: materialOf(name),
    // the beam reaches each item a little after the one before
    delay: `${SWEEP_START + ((i + 0.5) / props.technologies.length) * SWEEP}ms`,
  })),
)

const legend: Material[] = ['lang', 'frame', 'infra']
const belt = ref<HTMLElement>()

// items wrap onto several rows, so each one lights up when the beam reaches where it sits
function timeToBeam() {
  const box = belt.value?.getBoundingClientRect()
  if (!belt.value || !box?.width) return
  for (const el of belt.value.querySelectorAll<HTMLElement>('.xray__item')) {
    const at = el.getBoundingClientRect()
    const x = (at.left + at.width / 2 - box.left) / box.width
    el.style.setProperty('--delay', `${SWEEP_START + x * SWEEP}ms`)
  }
}

async function scan() {
  clearTimeout(timer)
  run.value++
  const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  if (still) return clear()
  state.value = 'scanning'
  await nextTick()
  timeToBeam()
  timer = setTimeout(clear, SWEEP_START + SWEEP + 150)
}

function clear() {
  state.value = 'cleared'
  scannerBeep()
  earn('xray')
}
</script>

<template>
  <section class="xray-block" aria-labelledby="xray-title">
    <div class="xray-block__head">
      <h2 id="xray-title" class="xray-block__title">{{ t('xray.title') }}</h2>
      <button
        type="button"
        class="sign"
        :class="{ 'sign--amber': state === 'idle' }"
        aria-controls="xray-screen"
        :aria-expanded="state !== 'idle'"
        :disabled="state === 'scanning'"
        @click="scan"
      >
        {{ state === 'idle' ? t('xray.open') : t('xray.again') }}
      </button>
    </div>

    <div v-if="state !== 'idle'" id="xray-screen" :key="run" class="xray" :data-state="state">
      <div ref="belt" class="xray__belt">
        <div class="xray__bag">
          <ul class="xray__items">
            <li
              v-for="item in items"
              :key="item.name"
              class="xray__item"
              :class="`is-${item.material}`"
              :style="{ '--delay': item.delay }"
            >
              <span class="xray__shape" aria-hidden="true" />
              <span class="xray__name">{{ item.name }}</span>
              <span class="sr-only">({{ t(`xray.${item.material}`) }})</span>
            </li>
          </ul>
        </div>
        <span class="xray__beam" aria-hidden="true" />
      </div>

      <p v-if="state === 'cleared'" class="xray__stamp">{{ t('xray.cleared') }} ✓</p>

      <ul class="xray__legend" aria-hidden="true">
        <li v-for="m in legend" :key="m" :class="`is-${m}`">{{ t(`xray.${m}`) }}</li>
      </ul>
    </div>

    <p class="sr-only" aria-live="polite">
      {{
        state === 'scanning' ? t('xray.scanning') : state === 'cleared' ? t('xray.clearedText') : ''
      }}
    </p>
  </section>
</template>

<style scoped>
.xray-block {
  display: grid;
  gap: var(--space-4);
  margin-top: var(--space-8);
}

.xray-block__head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
}

.xray-block__title {
  font-family: var(--font-board);
  font-size: 1.5rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.xray-block button:disabled {
  cursor: progress;
  opacity: 0.7;
}

/* the scanner monitor: deep blue glass in the steel frame of the boards */
.xray {
  --organic: #f5a04a;
  --metal: #5aa9ff;
  --other: #5fd68a;
  position: relative;
  display: grid;
  gap: var(--space-4);
  padding: var(--space-5);
  background: radial-gradient(ellipse at center, #10264a 0%, #081428 75%);
  border: 6px solid var(--steel);
  box-shadow:
    inset 0 0 0 2px var(--hinge),
    0 24px 48px -24px rgb(22 23 26 / 0.55);
  color: #d8e6ff;
  overflow: hidden;
}

.xray__belt {
  position: relative;
  container-type: inline-size;
  padding-block: var(--space-4);
  /* the rollers of the conveyor */
  background: repeating-linear-gradient(90deg, rgb(255 255 255 / 0.05) 0 2px, transparent 2px 28px)
    bottom / 100% 10px no-repeat;
}

/* a soft-sided suitcase, outline only, the way the scanner draws it */
.xray__bag {
  position: relative;
  max-width: 40rem;
  margin-inline: auto;
  padding: var(--space-5) var(--space-4);
  border: 3px solid rgb(216 230 255 / 0.55);
  border-radius: 14px;
  animation: bag-in 500ms var(--ease-out) both;
}

.xray__bag::before {
  content: '';
  position: absolute;
  top: -18px;
  left: 50%;
  width: 72px;
  height: 18px;
  border: 3px solid rgb(216 230 255 / 0.55);
  border-bottom: 0;
  border-radius: 10px 10px 0 0;
  translate: -50% 0;
}

.xray__items {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: var(--space-5);
  margin: 0;
  padding: 0;
  list-style: none;
}

.xray__item {
  --tone: var(--metal);
  display: grid;
  justify-items: center;
  gap: var(--space-2);
  animation: reveal 220ms var(--ease-out) var(--delay) both;
}

.xray__item.is-lang {
  --tone: var(--organic);
}

.xray__item.is-infra {
  --tone: var(--other);
}

/* see-through shapes, brighter at the edges, like an x-ray image */
.xray__shape {
  position: relative;
  display: block;
  background: color-mix(in srgb, var(--tone) 35%, transparent);
  border: 2px solid var(--tone);
  box-shadow: 0 0 12px color-mix(in srgb, var(--tone) 45%, transparent);
}

/* a language is a book: a thick cover with a spine */
.is-lang .xray__shape {
  width: 44px;
  height: 56px;
  border-radius: 3px;
  box-shadow:
    inset 8px 0 0 color-mix(in srgb, var(--tone) 45%, transparent),
    0 0 12px color-mix(in srgb, var(--tone) 45%, transparent);
}

/* a framework is a laptop: lid and screen */
.is-frame .xray__shape {
  width: 64px;
  height: 42px;
  border-radius: 4px;
}

.is-frame .xray__shape::after {
  content: '';
  position: absolute;
  inset: 6px;
  border: 1px solid var(--tone);
  border-radius: 2px;
}

/* data and infrastructure are a can, with its round top */
.is-infra .xray__shape {
  width: 40px;
  height: 54px;
  border-radius: 50% / 14%;
}

.is-infra .xray__shape::before {
  content: '';
  position: absolute;
  inset: 0 0 auto;
  height: 14px;
  border-bottom: 2px solid var(--tone);
  border-radius: 50%;
}

.xray__name {
  color: var(--tone);
  font-family: var(--font-board);
  font-size: 1rem;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}

/* the scanning beam crosses the belt once */
.xray__beam {
  position: absolute;
  inset-block: 0;
  left: 0;
  width: 3px;
  background: #b9fff0;
  box-shadow: 0 0 18px 4px rgb(120 255 220 / 0.55);
  opacity: 0;
  pointer-events: none;
  animation: sweep 1100ms linear 400ms both;
}

.xray__stamp {
  position: absolute;
  top: var(--space-4);
  right: var(--space-4);
  padding: var(--space-1) var(--space-3);
  border: 3px solid var(--other);
  border-radius: 4px;
  color: var(--other);
  font-family: var(--font-board);
  font-size: 1.25rem;
  font-weight: 700;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  rotate: -8deg;
  animation: stamp 220ms var(--ease-out) both;
}

/* on a phone the corner is the bag's handle, so the stamp lands below the bag */
@media (max-width: 600px) {
  .xray__stamp {
    position: static;
    justify-self: center;
  }
}

.xray__legend {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: var(--space-2) var(--space-5);
  margin: 0;
  padding: 0;
  list-style: none;
  font-size: 0.9375rem;
}

.xray__legend li {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
}

.xray__legend li::before {
  content: '';
  width: 12px;
  height: 12px;
  border-radius: 2px;
  background: var(--tone, var(--metal));
}

.xray__legend .is-lang {
  --tone: var(--organic);
}

.xray__legend .is-infra {
  --tone: var(--other);
}

@keyframes bag-in {
  from {
    transform: translateX(-24px);
    opacity: 0;
  }
}

@keyframes sweep {
  0% {
    transform: translateX(0);
    opacity: 1;
  }
  95% {
    opacity: 1;
  }
  100% {
    transform: translateX(100cqw);
    opacity: 0;
  }
}

@keyframes reveal {
  from {
    transform: scale(0.94);
    opacity: 0;
  }
}

@keyframes stamp {
  from {
    transform: scale(1.25);
    opacity: 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  .xray__bag,
  .xray__item,
  .xray__stamp {
    animation: none;
  }

  .xray__beam {
    display: none;
  }
}
</style>
