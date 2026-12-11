<script lang="ts">
// the name spins in once per visit, not on every return to the home page
let introPlayed = false
</script>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import SplitFlap from '@/components/board/SplitFlap.vue'
import DepartureBoard, { type DepartureRow } from '@/components/board/DepartureBoard.vue'
import { career } from '@/data/career'
import { certificates } from '@/data/certificates'
import { profile } from '@/data/profile'
import { useProjectsStore } from '@/stores/projects'
import ProjectLookup from '@/components/projects/ProjectLookup.vue'
import AnnounceButton from '@/components/board/AnnounceButton.vue'
import AfterPaint from '@/components/layout/AfterPaint.vue'
import RunwayActivity from '@/components/board/RunwayActivity.vue'
import RecruiterCheckin from '@/components/board/RecruiterCheckin.vue'
import { arrivalRows, careerRows } from '@/utils/board'
import { brasiliaHour, nextRow, offDuty } from '@/utils/shift'
import { t, tr } from '@/i18n'
import { TAP, buzz } from '@/utils/haptics'
import { doneHint, hintsDone } from '@/utils/hints'
import { openQuick } from '@/utils/quick'

const store = useProjectsStore()
const playIntro = !introPlayed
introPlayed = true

// the top row is the open seat: the next destination is the reader's team
const nextStatus = ref<0 | 1>(0)
let swap: ReturnType<typeof setTimeout> | undefined

// at night in Brasília the row says when I'm back; checked each minute while open
const offShift = ref(offDuty(brasiliaHour()))
let shiftCheck: ReturnType<typeof setInterval> | undefined
onMounted(
  () => (shiftCheck = setInterval(() => (offShift.value = offDuty(brasiliaHour())), 60_000)),
)
onBeforeUnmount(() => clearInterval(shiftCheck))

onMounted(() => {
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
    nextStatus.value = 1
    return
  }
  // flips once and stays, so nothing on the page keeps moving on its own
  swap = setTimeout(() => (nextStatus.value = 1), 4500)
})
onBeforeUnmount(() => clearTimeout(swap))

const departures = computed<DepartureRow[]>(() => [
  nextRow(offShift.value, nextStatus.value),
  ...careerRows(career),
])

const arrivals = computed(() => arrivalRows(certificates))

// the big board answers a click: each one flips it to another true fact, then back to the name
const frame = ref(0)
const touched = ref(false)
const frames = computed(() => [
  {
    name: [{ text: 'Abner' }, { text: 'Bolandim' }],
    role: [{ text: 'Full Stack', amber: true }, { text: '· C# + React' }],
  },
  {
    name: [{ text: t('hero.available') }],
    role: [{ text: t('next.boarding'), amber: true }, { text: t('hero.now') }],
  },
  {
    name: [{ text: 'C# · .NET' }],
    role: [{ text: 'React', amber: true }, { text: '· Vue · TypeScript' }],
  },
  {
    name: [{ text: t('hero.back') }],
    role: [{ text: 'BR' }, { text: '· Portugal ·' }, { text: 'BR', amber: true }],
  },
  {
    name: [{ text: t('hero.since') }],
    role: [{ text: t('projects.many', { n: store.projects.length }), amber: true }],
  },
])
const shown = computed(() => frames.value[frame.value]!)

// the board answers the mouse: letters turn in its wake, the board leans toward it
// and a light follows it across the flaps. on a phone a sideways swipe does the same,
// while up and down still scroll the page
const board = ref<HTMLElement>()
const nameFlaps = ref<InstanceType<typeof SplitFlap>>()
const roleFlaps = ref<InstanceType<typeof SplitFlap>>()
const LEAN = 3
let pointer: { x: number; y: number } | undefined
let frameId = 0
// where a finger first came down; a swipe is not a tap, so it doesn't flip the board
let press: { x: number; y: number } | undefined
let swiped = false
const SWIPE = 10

function follow() {
  frameId = 0
  const el = board.value
  if (!el || !pointer) return
  const box = el.getBoundingClientRect()
  const px = (pointer.x - box.left) / box.width
  const py = (pointer.y - box.top) / box.height
  el.style.setProperty('--mx', `${pointer.x - box.left}px`)
  el.style.setProperty('--my', `${pointer.y - box.top}px`)
  el.style.setProperty('--lean-x', `${((px - 0.5) * LEAN * 2).toFixed(2)}deg`)
  el.style.setProperty('--lean-y', `${((0.5 - py) * LEAN * 2).toFixed(2)}deg`)
  // the reach grows with the letters, so a phone-sized board and a wide one feel the same
  const cell = parseFloat(getComputedStyle(el).getPropertyValue('--name-cell')) || 60
  nameFlaps.value?.stir(pointer.x, pointer.y, cell * 1.5)
  roleFlaps.value?.stir(pointer.x, pointer.y, cell * 1.2)
}

function onPointerDown(event: PointerEvent) {
  if (event.pointerType !== 'touch') return
  press = { x: event.clientX, y: event.clientY }
  swiped = false
}

function onPointerMove(event: PointerEvent) {
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
  if (event.pointerType === 'touch') {
    // a finger only stirs the board while it is down and sliding
    if (!press) return
    if (Math.abs(event.clientX - press.x) > SWIPE) {
      swiped = true
      doneHint('swipe')
    }
  }
  pointer = { x: event.clientX, y: event.clientY }
  board.value?.classList.add('is-near')
  frameId ||= requestAnimationFrame(follow)
}

function onPointerLeave() {
  press = undefined
  pointer = undefined
  cancelAnimationFrame(frameId)
  frameId = 0
  const el = board.value
  el?.classList.remove('is-near')
  el?.style.setProperty('--lean-x', '0deg')
  el?.style.setProperty('--lean-y', '0deg')
}
onBeforeUnmount(() => cancelAnimationFrame(frameId))

function nextFrame() {
  if (swiped) {
    swiped = false
    return
  }
  touched.value = true
  buzz(TAP)
  frame.value = (frame.value + 1) % frames.value.length
}
</script>

<template>
  <section class="hero" aria-labelledby="hero-title">
    <div
      ref="board"
      class="hero__board"
      @click="nextFrame"
      @pointerdown="onPointerDown"
      @pointermove="onPointerMove"
      @pointerleave="onPointerLeave"
      @pointercancel="onPointerLeave"
    >
      <!-- the heading stays the name for search and screen readers, whatever the flaps show -->
      <h1 id="hero-title">
        <span class="sr-only">Abner Bolandim, Full Stack · C# + React</span>
        <span class="hero__flaps" aria-hidden="true">
          <span class="hero__layer">
            <span class="hero__name">
              <SplitFlap ref="nameFlaps" :segments="shown.name" :animate="playIntro || touched" />
            </span>
            <span class="hero__role">
              <SplitFlap ref="roleFlaps" :segments="shown.role" :animate="playIntro || touched" />
            </span>
          </span>
          <!-- an invisible copy of the name holds the board at its tallest, so flipping never moves the page -->
          <span class="hero__layer hero__sizer">
            <span class="hero__name"
              ><SplitFlap :segments="frames[0]!.name" :animate="false"
            /></span>
            <span class="hero__role"
              ><SplitFlap :segments="frames[0]!.role" :animate="false"
            /></span>
          </span>
        </span>
      </h1>
      <button type="button" class="hero__flip" data-cursor="flip" @click.stop="nextFrame">
        <span aria-hidden="true">↻</span> {{ t('hero.flip') }}
        <span class="hero__step">{{ frame + 1 }}/{{ frames.length }}</span>
      </button>
      <AnnounceButton class="hero__announce" />
    </div>

    <p v-if="!hintsDone.includes('swipe')" class="touch-hint">
      <span aria-hidden="true">↔</span> {{ t('hint.swipe') }}
    </p>

    <div class="hero__lede">
      <p>{{ tr(profile, 'headline') }} {{ t('home.lede') }}</p>
      <div class="hero__actions">
        <RouterLink to="/projetos" class="sign sign--amber">{{ t('home.seeProjects') }}</RouterLink>
        <RouterLink to="/sobre#contato" class="sign">{{ t('home.contact') }}</RouterLink>
      </div>
      <button type="button" class="hero__quick" @click="openQuick">
        {{ t('quick.homeLink') }} <span aria-hidden="true">→</span>
      </button>
    </div>
  </section>

  <!-- below the fold: built just after the top has painted on first load -->
  <!-- like at the airport: check-in first, then the departures -->
  <AfterPaint>
    <section id="check-in" class="block" aria-labelledby="checkin-title">
      <h2 id="checkin-title" class="block__title">{{ t('checkin.title') }}</h2>
      <p class="block__intro">{{ t('checkin.intro') }}</p>
      <RecruiterCheckin />
    </section>
  </AfterPaint>

  <AfterPaint>
    <section class="block" aria-labelledby="departures-title">
      <h2 id="departures-title" class="block__title">{{ t('home.departures') }}</h2>
      <DepartureBoard
        :rows="departures"
        :columns="[t('board.time'), t('board.destination'), t('board.place'), t('board.status')]"
        labelledby="departures-title"
      />
    </section>
  </AfterPaint>

  <AfterPaint>
    <section class="block" aria-labelledby="arrivals-title">
      <div class="block__head">
        <h2 id="arrivals-title" class="block__title">{{ t('home.arrivals') }}</h2>
        <RouterLink to="/sobre#certs" class="block__more">{{
          t('home.all', { n: certificates.length })
        }}</RouterLink>
      </div>
      <DepartureBoard
        :rows="arrivals"
        :columns="[t('arrivals.time'), t('arrivals.cargo'), t('arrivals.from'), t('board.status')]"
        labelledby="arrivals-title"
      />
    </section>
  </AfterPaint>

  <AfterPaint>
    <section class="block" aria-labelledby="featured-title">
      <div class="block__head">
        <h2 id="featured-title" class="block__title">{{ t('home.featured') }}</h2>
        <RouterLink to="/projetos" class="block__more">{{
          t('home.all', { n: store.projects.length })
        }}</RouterLink>
      </div>
      <ProjectLookup labelledby="featured-title" />
    </section>
  </AfterPaint>

  <AfterPaint>
    <section class="block" aria-labelledby="activity-title">
      <div class="block__head">
        <h2 id="activity-title" class="block__title">{{ t('activity.title') }}</h2>
        <a
          href="https://github.com/abnerbolandim"
          target="_blank"
          rel="noopener"
          class="block__more"
          >{{ t('activity.profile') }}</a
        >
      </div>
      <p class="block__intro">{{ t('activity.intro') }}</p>
      <RunwayActivity />
    </section>
  </AfterPaint>
</template>

<style scoped>
/* the main board: steel frame, black field, the name on flaps */
.hero__board {
  --name-cell: clamp(
    17px,
    calc((min(100vw, var(--max-width)) - 2 * var(--gutter) - 56px) / 15.2),
    80px
  );
  padding: clamp(12px, 2vw, 24px);
  background: var(--board);
  border: 6px solid var(--steel);
  box-shadow:
    inset 0 0 0 2px var(--hinge),
    0 24px 48px -24px rgb(22 23 26 / 0.55);
}

.hero__board {
  position: relative;
  cursor: pointer;
  /* sideways swipes stay with the board, up and down still scroll */
  touch-action: pan-y pinch-zoom;
  transform: perspective(1400px) rotateX(var(--lean-y, 0deg)) rotateY(var(--lean-x, 0deg));
  transition: transform 300ms var(--ease-out);
}

/* the concourse light catching the flaps where the pointer is */
.hero__board::after {
  content: '';
  position: absolute;
  inset: 0;
  pointer-events: none;
  background: radial-gradient(
    circle calc(var(--name-cell) * 4) at var(--mx, 50%) var(--my, 50%),
    rgb(255 255 255 / 0.09),
    transparent 70%
  );
  opacity: 0;
  transition: opacity 300ms var(--ease-out);
}

.hero__board.is-near::after {
  opacity: 1;
}

.hero__flaps {
  display: grid;
  /* a long line wraps inside the board instead of widening it */
  grid-template-columns: minmax(0, 1fr);
}

.hero__layer {
  grid-area: 1 / 1;
}

.hero__sizer {
  visibility: hidden;
}

/* the board's own switch, for keyboards and for anyone who wants a hint it can be clicked */
/* sits beside the flip button, on the same line when there is room */
.hero__announce {
  display: inline-flex;
  margin-top: calc(var(--name-cell) * 0.2);
}

.hero__flip {
  /* the space sits after it, so a button that wraps below starts flush left */
  margin-right: var(--space-2);
  display: inline-flex;
  align-items: center;
  gap: 0.5em;
  min-height: 40px;
  margin-top: calc(var(--name-cell) * 0.2);
  padding: 0 var(--space-3);
  border: 0;
  background: var(--flap);
  color: var(--letter-dim);
  font-family: var(--font-board);
  font-size: 0.9375rem;
  font-weight: 700;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  cursor: pointer;
  transition:
    background-color var(--dur-fast) var(--ease-out),
    color var(--dur-fast) var(--ease-out);
}

.hero__board:hover .hero__flip,
.hero__flip:focus-visible {
  background: var(--steel-dark);
  color: var(--letter);
}

.hero__flip:active {
  transform: scale(0.97);
}

.hero__step {
  color: var(--amber);
  font-variant-numeric: tabular-nums;
}

.hero__name {
  --cell: var(--name-cell);
  display: block;
}

.hero__role {
  --cell: calc(var(--name-cell) * 0.6);
  display: block;
  margin-top: calc(var(--name-cell) * 0.28);
}

/* for the recruiter in a hurry: a plain line, not another sign */
.hero__quick {
  flex-basis: 100%;
  min-height: 44px;
  padding: 0;
  border: 0;
  background: none;
  color: var(--ink);
  font-family: var(--font-text);
  font-size: 1rem;
  font-weight: 600;
  text-align: left;
  text-decoration: underline;
  text-decoration-color: var(--amber);
  text-decoration-thickness: 2px;
  text-underline-offset: 0.3em;
  cursor: pointer;
}

.hero__lede {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-5) var(--space-7);
  margin-top: var(--space-6);
}

.hero__lede p {
  max-width: 36ch;
  color: var(--ink);
  font-size: clamp(1.25rem, 2vw, 1.625rem);
  font-weight: 500;
  line-height: 1.3;
}

.hero__actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-3);
}

.block {
  margin-top: var(--space-9);
}

/* phones: the name takes two rows so the flaps stay big */
@media (max-width: 600px) {
  .hero__board {
    --name-cell: calc((100vw - 2 * var(--gutter) - 36px) / 8.6);
  }

  .hero__role {
    --cell: calc(var(--name-cell) * 0.5);
  }

  .block {
    margin-top: var(--space-8);
  }
}

.block__head {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: var(--space-3);
}

.block__title {
  margin-bottom: var(--space-4);
  color: var(--ink);
  font-family: var(--font-board);
  font-size: clamp(2.5rem, 5vw, 4.5rem);
  font-weight: 800;
  line-height: 0.9;
  letter-spacing: 0.01em;
}

.block__intro {
  max-width: 46rem;
  margin-bottom: var(--space-4);
  color: var(--ink-soft);
  font-size: 1.125rem;
}

.block__more {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  color: var(--ink);
  font-family: var(--font-board);
  font-size: 1.125rem;
  font-weight: 700;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  text-decoration-color: var(--amber);
  text-decoration-thickness: 3px;
  text-underline-offset: 0.35em;
}
</style>
