<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { t } from '@/i18n'

// the three stops of the journey, spaced by real time: 2020 → 2024 → nov 2026
const START = 2020
const END = 2026 + 10 / 12
const at = (year: number) => (year - START) / (END - START)

const stops = computed(() => [
  { place: t('about.brazil'), year: '2020', pos: 0, first: true },
  { place: 'Portugal', year: '2024', pos: at(2024) },
  { place: t('about.brazil'), year: '2026', pos: 1, home: true },
])

// how far down the page the reader is: the plane flies with them
const progress = ref(0)
let frame = 0

function measure() {
  frame = 0
  const room = document.documentElement.scrollHeight - window.innerHeight
  progress.value = room > 0 ? Math.min(1, Math.max(0, window.scrollY / room)) : 0
}

const onScroll = () => {
  if (!frame) frame = requestAnimationFrame(measure)
}

onMounted(() => {
  measure()
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('resize', onScroll, { passive: true })
})
onBeforeUnmount(() => {
  cancelAnimationFrame(frame)
  window.removeEventListener('scroll', onScroll)
  window.removeEventListener('resize', onScroll)
})
</script>

<template>
  <div class="route" :style="{ '--p': progress }">
    <p class="sr-only">
      {{ stops.map((s) => `${s.place} ${s.year}`).join(', ') }}
    </p>
    <div class="route__track" aria-hidden="true">
      <span class="route__done" />
      <span
        v-for="stop in stops"
        :key="stop.year"
        class="route__stop"
        :class="{ 'is-passed': progress >= stop.pos - 0.001, 'is-first': stop.first, 'is-home': stop.home }"
        :style="{ '--at': stop.pos }"
      >
        <span class="route__lamp" />
        <span class="route__label"
          >{{ stop.place }} <span class="route__year">{{ stop.year }}</span></span
        >
      </span>
      <svg class="route__plane" viewBox="0 0 24 24" width="22" height="22">
        <!-- a plane seen from above, nose to the right -->
        <path
          d="M16 13H21.5a1.5 1.5 0 0 0 0-3H16L10.5 2H8.5l2.5 8H6L4.3 7.8H3l1 4.2-1 4.2h1.3L6 14h5l-2.5 8h2z"
          fill="currentColor"
        />
      </svg>
    </div>
  </div>
</template>

<style scoped>
/* a slim board that docks at the top while the page is read */
.route {
  position: sticky;
  top: 0;
  z-index: 4;
  padding: var(--space-3) var(--space-6) var(--space-2);
  background: var(--board);
  border: 4px solid var(--steel);
  color: var(--letter-dim);
  font-family: var(--font-board);
  text-transform: uppercase;
}

/* on narrow screens the scroll runway lies across the top, so the board docks just below it */
@media (max-width: 1199.98px) {
  .route {
    top: 13px;
  }
}

.route__track {
  position: relative;
  height: 46px;
  container-type: inline-size;
}

/* the route still to fly: a dashed line */
.route__track::before {
  content: '';
  position: absolute;
  top: 10px;
  left: 0;
  right: 0;
  border-top: 2px dashed var(--lamp-off);
}

/* the route already flown fills in amber behind the plane */
.route__done {
  position: absolute;
  top: 10px;
  left: 0;
  width: 100%;
  height: 2px;
  background: var(--amber);
  transform: scaleX(var(--p));
  transform-origin: left;
}

.route__stop {
  position: absolute;
  top: 5px;
  left: calc(var(--at) * 100%);
  display: grid;
  justify-items: center;
  gap: 6px;
  translate: -50% 0;
}

/* the first and last stop keep their labels inside the board */
.route__stop.is-first {
  justify-items: start;
  translate: -6px 0;
}

.route__stop.is-home {
  justify-items: end;
  translate: calc(-100% + 6px) 0;
}

.route__lamp {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: var(--lamp-off);
  box-shadow: 0 0 0 3px var(--board);
  transition: background-color var(--dur-fast) var(--ease-out);
}

.route__label {
  font-size: 0.8125rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  white-space: nowrap;
  transition: color var(--dur-fast) var(--ease-out);
}

.route__year {
  color: var(--letter-dim);
}

.is-passed .route__lamp {
  background: var(--letter);
}

.is-passed .route__label {
  color: var(--letter);
}

.is-home.is-passed .route__lamp {
  background: var(--amber);
}

.is-home.is-passed .route__label {
  color: var(--amber);
}

/* the plane rides the line; 100cqw is the width of the track */
.route__plane {
  position: absolute;
  top: 0;
  left: 0;
  color: var(--amber);
  translate: calc(var(--p) * 100cqw - 50%) 0;
  filter: drop-shadow(0 0 0 var(--board)) drop-shadow(0 0 2px var(--board));
}

@media (max-width: 600px) {
  .route {
    padding-inline: var(--space-4);
  }

  .route__label {
    font-size: 0.6875rem;
    letter-spacing: 0.08em;
  }
}
</style>
