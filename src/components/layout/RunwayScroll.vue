<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { SHAPE } from '@/utils/plane'
import { scrollProgress } from '@/utils/runway'
import { RUMBLE, buzz } from '@/utils/haptics'

// a runway that lights up as the page scrolls: a plane rolls
// along it, and at the very bottom it takes off. decoration only: down the margin on wide
// screens, across the top of the screen on phones
const LAMPS = 18
const strip = ref<HTMLElement>()
const lit = ref(0)
const room = ref(false)
const flight = ref<'ground' | 'airborne'>('ground')
let frame = 0
let resize: ResizeObserver | undefined

function measure() {
  frame = 0
  const el = strip.value
  if (!el) return
  const height = document.documentElement.scrollHeight
  // a page that barely scrolls has no runway to roll along
  room.value = height - innerHeight > innerHeight * 0.5
  const p = scrollProgress(scrollY, height, innerHeight)
  el.style.setProperty('--p', p.toFixed(4))
  lit.value = Math.round(p * LAMPS)
  if (p >= 0.995) {
    // the wheels leave the ground: a short rumble in the hand
    if (flight.value === 'ground' && room.value) buzz(RUMBLE)
    flight.value = 'airborne'
  }
  // back up the page, a fresh plane waits at the start of the runway
  else if (p < 0.9) flight.value = 'ground'
}

function queue() {
  frame ||= requestAnimationFrame(measure)
}

onMounted(() => {
  addEventListener('scroll', queue, { passive: true })
  addEventListener('resize', queue)
  // pages grow after their first paint, and every route change swaps the page
  if (typeof ResizeObserver !== 'undefined') {
    resize = new ResizeObserver(queue)
    resize.observe(document.body)
  }
  measure()
})

onBeforeUnmount(() => {
  removeEventListener('scroll', queue)
  removeEventListener('resize', queue)
  resize?.disconnect()
  cancelAnimationFrame(frame)
})
</script>

<template>
  <div
    ref="strip"
    class="scroll-runway"
    :class="{ 'is-on': room }"
    :data-flight="flight"
    aria-hidden="true"
  >
    <span
      v-for="i in LAMPS"
      :key="i"
      class="scroll-runway__lamp"
      :class="{ 'is-lit': i <= lit }"
    />
    <svg class="scroll-runway__plane" viewBox="-12 -10 24 20" width="24" height="20">
      <path :d="SHAPE" />
    </svg>
  </div>
</template>

<style scoped>
.scroll-runway {
  display: none;
}

/* only where the margin beside the page is wide enough to hold it */
@media (min-width: 1200px) {
  .scroll-runway.is-on {
    position: fixed;
    top: 24vh;
    right: 22px;
    bottom: 24vh;
    z-index: 5;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    width: 22px;
    padding: 6px 0;
    container-type: size;
    pointer-events: none;
    /* a faint dashed centre line, so the lamps carry the light */
    background:
      linear-gradient(rgb(242 240 234 / 0.25) 50%, transparent 50%) center / 2px 14px repeat-y,
      var(--board);
    border: 1px solid var(--steel);
    opacity: 0.9;
  }
}

/* each row is a pair of edge lights, one on each side of the strip */
.scroll-runway__lamp {
  position: relative;
  height: 4px;
  background:
    radial-gradient(circle, var(--lamp-off) 1.5px, transparent 2px) left 2px center / 5px 5px
      no-repeat,
    radial-gradient(circle, var(--lamp-off) 1.5px, transparent 2px) right 2px center / 5px 5px
      no-repeat;
}

.scroll-runway__lamp.is-lit {
  background:
    radial-gradient(circle, var(--amber) 1.5px, transparent 2.5px) left 2px center / 5px 5px
      no-repeat,
    radial-gradient(circle, var(--amber) 1.5px, transparent 2.5px) right 2px center / 5px 5px
      no-repeat;
  filter: drop-shadow(0 0 3px var(--amber));
}

/* nose down the strip; it rolls with the scroll, straight from the page position */
.scroll-runway__plane {
  position: absolute;
  top: 0;
  left: 50%;
  fill: var(--amber);
  stroke: var(--dark-ink);
  stroke-width: 1;
  stroke-linejoin: round;
  translate: -50% calc(var(--p, 0) * (100cqh - 24px));
  rotate: 90deg;
}

[data-flight='ground'] .scroll-runway__plane {
  animation: roll-in 300ms var(--ease-out);
}

/* at the end of the page it lifts off: it grows toward the viewer and fades into the sky */
[data-flight='airborne'] .scroll-runway__plane {
  animation: lift-off 900ms ease-in forwards;
}

@keyframes roll-in {
  from {
    opacity: 0;
  }
}

@keyframes lift-off {
  to {
    opacity: 0;
    transform: translateX(40px) scale(2.4);
  }
}

/* phones and narrow windows: no margin to stand in, so the runway lies across the top
   of the screen and the plane rolls left to right */
@media (max-width: 1199.98px) {
  .scroll-runway.is-on {
    position: fixed;
    top: 0;
    right: 0;
    left: 0;
    z-index: 5;
    display: flex;
    justify-content: space-between;
    height: 12px;
    padding: 0 6px;
    container-type: size;
    pointer-events: none;
    background:
      linear-gradient(90deg, rgb(242 240 234 / 0.25) 50%, transparent 50%) center / 14px 1px
        repeat-x,
      var(--board);
    border-bottom: 1px solid var(--steel);
  }

  .scroll-runway__lamp {
    width: 4px;
    height: auto;
    background:
      radial-gradient(circle, var(--lamp-off) 1.5px, transparent 2px) center top 1px / 5px 5px
        no-repeat,
      radial-gradient(circle, var(--lamp-off) 1.5px, transparent 2px) center bottom 1px / 5px
        5px no-repeat;
  }

  .scroll-runway__lamp.is-lit {
    background:
      radial-gradient(circle, var(--amber) 1.5px, transparent 2.5px) center top 1px / 5px 5px
        no-repeat,
      radial-gradient(circle, var(--amber) 1.5px, transparent 2.5px) center bottom 1px / 5px
        5px no-repeat;
  }

  .scroll-runway__plane {
    top: 50%;
    left: 0;
    width: 18px;
    height: 15px;
    translate: calc(var(--p, 0) * (100cqw - 18px)) -50%;
    rotate: 0deg;
  }
}

@media (prefers-reduced-motion: reduce) {
  [data-flight='airborne'] .scroll-runway__plane {
    animation-name: fade-away;
  }
}

@keyframes fade-away {
  to {
    opacity: 0;
  }
}

@media print {
  .scroll-runway.is-on {
    display: none;
  }
}
</style>
