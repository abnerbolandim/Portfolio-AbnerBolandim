<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { monitorStatic } from '@/audio/flapSound'
import { t } from '@/i18n'
import { screenSrcset } from '@/utils/screens'
import { tilt } from '@/utils/tilt'

defineProps<{ image: string; title: string; alt: string }>()

// the same station TV as on the board, at full size: dark until it scrolls into view
const tv = ref<HTMLElement>()
const power = ref<'off' | 'on' | 'done'>('done')
let observer: IntersectionObserver | undefined

onMounted(() => {
  const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  if (reduce || typeof IntersectionObserver === 'undefined') return
  power.value = 'off'
  observer = new IntersectionObserver(
    ([entry]) => {
      if (!entry?.isIntersecting) return
      power.value = 'on'
      monitorStatic()
      observer?.disconnect()
    },
    { threshold: 0.4 },
  )
  observer.observe(tv.value!)
})
onBeforeUnmount(() => observer?.disconnect())

// the TV leans toward the mouse and the room light slides over its glass.
// touch and reduced motion keep it still
const TILT = 4
let pointer: { x: number; y: number } | undefined
let frameId = 0

function lean() {
  frameId = 0
  const el = tv.value
  if (!el || !pointer) return
  const box = el.getBoundingClientRect()
  const px = Math.min(1, Math.max(0, (pointer.x - box.left) / box.width))
  const py = Math.min(1, Math.max(0, (pointer.y - box.top) / box.height))
  el.style.setProperty('--tilt-x', `${((px - 0.5) * TILT * 2).toFixed(2)}deg`)
  el.style.setProperty('--tilt-y', `${((0.5 - py) * TILT * 2).toFixed(2)}deg`)
  el.style.setProperty('--glare-x', `${(px * 100).toFixed(1)}%`)
  el.style.setProperty('--glare-y', `${(py * 100).toFixed(1)}%`)
}

function onPointerMove(event: PointerEvent) {
  if (event.pointerType === 'touch') return
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
  pointer = { x: event.clientX, y: event.clientY }
  tv.value?.classList.add('is-held')
  frameId ||= requestAnimationFrame(lean)
}

function onPointerLeave() {
  pointer = undefined
  cancelAnimationFrame(frameId)
  frameId = 0
  const el = tv.value
  el?.classList.remove('is-held')
  el?.style.setProperty('--tilt-x', '0deg')
  el?.style.setProperty('--tilt-y', '0deg')
}
onBeforeUnmount(() => cancelAnimationFrame(frameId))

// on a phone the TV follows the hand: tip it and the light slides over the glass
watch(tilt, (now) => {
  const el = tv.value
  if (!el || !now || pointer) return
  el.classList.add('is-held')
  el.style.setProperty('--tilt-x', `${(now.x * TILT).toFixed(2)}deg`)
  el.style.setProperty('--tilt-y', `${(-now.y * TILT).toFixed(2)}deg`)
  el.style.setProperty('--glare-x', `${(50 + now.x * 50).toFixed(1)}%`)
  el.style.setProperty('--glare-y', `${(50 + now.y * 50).toFixed(1)}%`)
})
</script>

<template>
  <figure
    ref="tv"
    class="screen"
    :data-power="power"
    @pointermove="onPointerMove"
    @pointerleave="onPointerLeave"
  >
    <div class="screen__set">
      <!-- on phones the TV spans the page less its margins and frame -->
      <img
        :src="image"
        :srcset="screenSrcset(image)"
        sizes="(max-width: 860px) calc(100vw - 52px), 640px"
        :alt="alt"
        width="1280"
        height="800"
        decoding="async"
        class="screen__image"
      />
      <span v-if="power === 'on'" class="screen__static" aria-hidden="true" />
      <span class="screen__glare" aria-hidden="true" />
    </div>
    <figcaption class="screen__label">
      <span class="screen__lamp" aria-hidden="true" />{{ t('board.onAir') }} · {{ title }}
    </figcaption>
  </figure>
</template>

<style scoped>
.screen {
  margin: 0;
}

.screen__set {
  position: relative;
  transform: perspective(1400px) rotateX(var(--tilt-y, 0deg)) rotateY(var(--tilt-x, 0deg));
  transition: transform 400ms var(--ease-out);
  overflow: hidden;
  aspect-ratio: 16 / 10;
  background: #000;
  border: 6px solid var(--steel);
  outline: 6px solid var(--board);
  outline-offset: -12px;
}

.screen__image {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: top;
}

/* fine scanlines and a darker rim; lighter than the small TV, so the page stays readable */
.screen__set::after {
  content: '';
  position: absolute;
  inset: 0;
  pointer-events: none;
  background:
    repeating-linear-gradient(to bottom, rgb(0 0 0 / 0.08) 0 1px, transparent 1px 3px),
    radial-gradient(ellipse at center, transparent 70%, rgb(0 0 0 / 0.35));
}

/* the room light on the glass: a soft spot that follows the mouse */
.screen__glare {
  position: absolute;
  inset: 0;
  z-index: 2;
  pointer-events: none;
  background: radial-gradient(
    circle at var(--glare-x, 50%) var(--glare-y, 50%),
    rgb(255 255 255 / 0.22),
    transparent 45%
  );
  mix-blend-mode: screen;
  opacity: 0;
  transition: opacity 300ms var(--ease-out);
}

.is-held .screen__glare {
  opacity: 1;
}

.screen__static {
  position: absolute;
  inset: 0;
  z-index: 1;
  background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='100'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='1.2' numOctaves='2'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
  opacity: 0;
  animation: static 260ms steps(5) both;
}

.screen__label {
  display: flex;
  align-items: center;
  gap: 0.5em;
  width: fit-content;
  max-width: 100%;
  padding: 4px 10px;
  background: var(--board);
  color: var(--letter);
  font-family: var(--font-board);
  font-size: 0.875rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

.screen__lamp {
  flex: none;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--lamp-off);
  transition: background-color 150ms var(--ease-out);
}

[data-power='on'] .screen__lamp,
[data-power='done'] .screen__lamp {
  background: var(--signal-red);
}

/* switched off: a black glass, the picture waits behind it */
[data-power='off'] .screen__image {
  opacity: 0;
}

[data-power='on'] .screen__image {
  animation: power-on 320ms var(--ease-out);
}

@keyframes power-on {
  from {
    transform: scale(0.96, 0.02);
    filter: brightness(3);
  }
  60% {
    transform: scale(1, 1);
    filter: brightness(1.4);
  }
}

/* on paper: the picture alone, shown even if the TV never scrolled into view */
@media print {
  .screen {
    break-inside: avoid;
  }

  .screen__set {
    border: 1px solid #ccc;
    outline: 0;
  }

  .screen__set {
    transform: none;
  }

  .screen__set::after,
  .screen__static,
  .screen__glare,
  .screen__label {
    display: none;
  }

  [data-power] .screen__image {
    opacity: 1;
    animation: none;
  }
}

@keyframes static {
  0% {
    opacity: 0.85;
    background-position: 0 0;
  }
  50% {
    background-position: 40px 30px;
  }
  100% {
    opacity: 0;
    background-position: 80px 10px;
  }
}
</style>
