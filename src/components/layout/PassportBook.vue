<script setup lang="ts">
import { computed, nextTick, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { flapClick, stampThud } from '@/audio/flapSound'
import { t } from '@/i18n'
import type { Messages } from '@/i18n/messages'
import { earn } from '@/utils/miles'
import { STOPS, STOP_ROUTES, stampedAt, visited, type Stop } from '@/utils/passport'
import VisaStamp from './VisaStamp.vue'
import { buzz } from '@/utils/haptics'
import { doneHint, hintsDone } from '@/utils/hints'

const LABELS: Record<Stop, keyof Messages> = {
  departures: 'nav.departures',
  projects: 'nav.projects',
  project: 'passport.project',
  journey: 'nav.journey',
  contact: 'nav.contact',
}

/**
 * each stop gets a city from the real journey: home now, where the code began,
 * the first real project, Portugal, and the next team
 */
const VISAS: Record<
  Stop,
  { kind: 'round' | 'rect' | 'oval'; ink: string; city: string; tilt: number }
> = {
  departures: { kind: 'round', ink: '#c23b3b', city: "Santa Bárbara d'Oeste · BR", tilt: -8 },
  projects: { kind: 'rect', ink: '#2c5aa0', city: 'Americana · BR', tilt: 5 },
  project: { kind: 'oval', ink: '#2f7d4f', city: 'Piracicaba · BR', tilt: -4 },
  journey: { kind: 'rect', ink: '#6b3fa0', city: 'Albergaria-a-Velha · PT', tilt: 7 },
  contact: { kind: 'round', ink: '#c23b3b', city: '', tilt: -5 },
}

const dialog = ref<HTMLDialogElement>()
// the contents only exist while it's open, so the page starts up without building them
const shown = ref(false)
const opened = ref(0)

const two = (n: number) => String(n).padStart(2, '0')

const visas = computed(() =>
  STOPS.map((stop) => {
    const at = new Date(stampedAt.value[stop] ?? Date.now())
    const month = t('months').split(' ')[at.getMonth()]
    return {
      stop,
      ...VISAS[stop],
      city: VISAS[stop].city || t('passport.yourTeam'),
      label: t(LABELS[stop]),
      stamped: visited.value.includes(stop),
      date: `${two(at.getDate())} ${month} ${at.getFullYear()}`,
      time: `${two(at.getHours())}:${two(at.getMinutes())}`,
      tag: VISAS[stop].kind === 'oval' ? t('passport.arrival') : t('passport.entry'),
    }
  }),
)
// the book has two pages: three stamps on the first, two and the seal on the second
const pages = computed(() => [visas.value.slice(0, 3), visas.value.slice(3)])
const complete = computed(() => visited.value.length === STOPS.length)

async function open() {
  opened.value++
  shown.value = true
  await nextTick()
  dialog.value?.showModal()
  dialog.value?.scrollTo?.(0, 0)
  flapClick()
  earn('visas')
}
const close = () => dialog.value?.close()

// press and hold a stamp to ink it, let go to slam it down again: the longer the hold,
// the harder it lands, and a second, slightly smudged print is left beside the first
const HOLD_MS = 600
const loading = ref<Stop>()
let pressedAt = 0
interface Smudge {
  x: number
  y: number
  turn: number
  ink: number
}
const smudges = ref<Partial<Record<Stop, Smudge>>>({})

function press(stop: Stop, event: PointerEvent) {
  loading.value = stop
  pressedAt = performance.now()
  ;(event.currentTarget as HTMLElement).setPointerCapture?.(event.pointerId)
}

function release(stop: Stop, event: PointerEvent) {
  if (loading.value !== stop) return
  loading.value = undefined
  const force = 0.3 + 0.7 * Math.min(1, (performance.now() - pressedAt) / HOLD_MS)
  const wobble = () => (Math.random() - 0.5) * 2
  smudges.value = {
    ...smudges.value,
    [stop]: {
      x: wobble() * 5 * force,
      y: wobble() * 5 * force,
      turn: wobble() * 4,
      ink: 0.2 + force * 0.3,
    },
  }
  stampThud()
  buzz(Math.round(15 + force * 35))
  doneHint('stamp')
  const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  const visa = (event.currentTarget as HTMLElement).querySelector('.visa')
  if (!still && visa?.animate) {
    visa.animate({ scale: [String(1 + force * 0.08), String(1 - force * 0.08), '1'] }, {
      duration: 220,
      easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
    })
  }
}

defineExpose({ open })
</script>

<template>
  <dialog
    ref="dialog"
    class="book"
    aria-labelledby="book-title"
    @click.self="close"
    @close="shown = false"
  >
    <div v-if="shown" class="book__cover">
      <h2 id="book-title" class="book__title">
        {{ t('passport.title') }}
        <span class="book__count">{{ visited.length }}/{{ STOPS.length }}</span>
      </h2>
      <p v-if="visited.length && !hintsDone.includes('stamp')" class="touch-hint book__hint">
        {{ t('hint.stamp') }}
      </p>

      <!-- a new key each time it opens, so the stamps land again -->
      <div :key="opened" class="book__spread">
        <section
          v-for="(page, p) in pages"
          :key="p"
          class="page"
          :aria-label="t('passport.page', { n: p + 1 })"
        >
          <p class="page__head">
            <span>{{ t('passport.visas') }}</span>
            <span>{{ p + 1 }}</span>
          </p>
          <ul class="page__stamps">
            <li
              v-for="(visa, i) in page"
              :key="visa.stop"
              class="slot"
              :class="{ 'is-inked': visa.stamped, 'is-loading': loading === visa.stop }"
              :style="{ '--tilt': `${visa.tilt}deg`, '--i': p * 3 + i }"
              @pointerdown="visa.stamped && press(visa.stop, $event)"
              @pointerup="release(visa.stop, $event)"
              @pointercancel="loading = undefined"
              @contextmenu="visa.stamped && $event.preventDefault()"
            >
              <template v-if="visa.stamped">
                <!-- the second print, a little off and blurred, under the hand-held stamp -->
                <VisaStamp
                  v-if="smudges[visa.stop]"
                  :id="`${visa.stop}-smudge`"
                  class="smudge"
                  :style="{
                    translate: `${smudges[visa.stop]!.x}px ${smudges[visa.stop]!.y}px`,
                    rotate: `calc(var(--tilt) + ${smudges[visa.stop]!.turn}deg)`,
                    opacity: smudges[visa.stop]!.ink,
                  }"
                  :kind="visa.kind"
                  :ink="visa.ink"
                  :label="visa.label"
                  :city="visa.city"
                  :date="visa.date"
                  :time="visa.time"
                  :tag="visa.tag"
                />
                <VisaStamp
                  :id="visa.stop"
                  :kind="visa.kind"
                  :ink="visa.ink"
                  :label="visa.label"
                  :city="visa.city"
                  :date="visa.date"
                  :time="visa.time"
                  :tag="visa.tag"
                />
                <span class="sr-only"
                  >{{ visa.label }}: {{ t('passport.stampedOn', { date: visa.date }) }}</span
                >
              </template>
              <!-- not visited yet: an empty space and the way there -->
              <template v-else>
                <span class="slot__name">{{ visa.label }}</span>
                <RouterLink :to="STOP_ROUTES[visa.stop]" class="slot__go" @click="close">
                  {{ t('passport.go') }} <span aria-hidden="true">→</span>
                </RouterLink>
              </template>
            </li>
            <li v-if="p === 1" class="seal" :class="{ 'is-sealed': complete }">
              <span v-if="complete" class="seal__text">{{ t('passport.complete') }}</span>
              <span v-else class="seal__hint">{{ t('passport.sealHint') }}</span>
            </li>
          </ul>
        </section>
      </div>

      <div class="book__actions">
        <RouterLink v-if="complete" to="/sobre#contato" class="sign sign--amber" @click="close">
          {{ t('passport.talk') }}
        </RouterLink>
        <button type="button" class="book__close" @click="close">{{ t('keys.close') }}</button>
      </div>
    </div>
  </dialog>
</template>

<style scoped>
/* the passport: a dark navy cover around two paper pages */
.book {
  width: min(46rem, calc(100% - 32px));
  max-height: calc(100dvh - 32px);
  margin: auto;
  padding: 0;
  border: 0;
  border-radius: 14px;
  background: #1d2a3f;
  color: var(--letter);
  box-shadow: 0 30px 60px -20px rgb(0 0 0 / 0.6);
}

.book::backdrop {
  background: rgb(22 23 26 / 0.6);
}

.book[open] {
  animation: book-in 240ms var(--ease-out);
}

@keyframes book-in {
  from {
    opacity: 0;
    transform: scale(0.96) translateY(8px);
  }
}

.book__cover {
  display: grid;
  gap: var(--space-4);
  padding: var(--space-5);
}

.book__title {
  display: flex;
  align-items: baseline;
  gap: 0.5em;
  color: #e7c66b;
  font-family: var(--font-board);
  font-size: clamp(1.5rem, 4vw, 2rem);
  font-weight: 800;
  letter-spacing: 0.16em;
  text-transform: uppercase;
}

.book__hint {
  margin: calc(-1 * var(--space-2)) 0 var(--space-3);
  color: rgb(231 198 107 / 0.8);
  letter-spacing: normal;
  text-transform: none;
}

.book__count {
  font-size: 0.6em;
  letter-spacing: 0.1em;
  font-variant-numeric: tabular-nums;
}

.book__spread {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0;
  border-radius: 6px;
  overflow: hidden;
  box-shadow: 0 2px 0 rgb(0 0 0 / 0.25);
}

/* paper with a faint security pattern and a crease down the middle */
.page {
  display: grid;
  align-content: start;
  gap: var(--space-3);
  min-width: 0;
  padding: var(--space-4);
  background:
    repeating-radial-gradient(circle at 30% 20%, transparent 0 9px, rgb(44 90 160 / 0.05) 9px 10px),
    repeating-linear-gradient(115deg, transparent 0 14px, rgb(107 63 160 / 0.035) 14px 15px),
    #f1ecdf;
  color: #3d4048;
}

.page:first-child {
  box-shadow: inset -14px 0 18px -16px rgb(0 0 0 / 0.45);
}

.page:last-child {
  box-shadow: inset 14px 0 18px -16px rgb(0 0 0 / 0.45);
}

.page__head {
  display: flex;
  justify-content: space-between;
  max-width: none;
  padding-bottom: var(--space-1);
  border-bottom: 1px solid rgb(61 64 72 / 0.25);
  font-family: var(--font-board);
  font-size: 0.8125rem;
  font-weight: 700;
  letter-spacing: 0.22em;
  text-transform: uppercase;
}

.page__stamps {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--space-3);
  margin: 0;
  padding: 0;
  list-style: none;
}

.slot {
  display: grid;
  place-items: center;
  min-height: 7.5rem;
}

/* an empty space waits for its stamp, dashed like a form */
.slot:not(.is-inked) {
  align-content: center;
  gap: var(--space-1);
  border: 2px dashed rgb(61 64 72 / 0.3);
  border-radius: 8px;
  font-family: var(--font-board);
  text-transform: uppercase;
}

.slot__name {
  font-size: 0.9375rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  opacity: 0.55;
}

.slot__go {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  color: #2c5aa0;
  font-size: 0.875rem;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-decoration: underline;
  text-underline-offset: 0.3em;
}

/* a stamp lands crooked, slammed down one after another */
.slot.is-inked :deep(.visa) {
  rotate: var(--tilt);
  animation: slam 260ms var(--ease-out) both;
  animation-delay: calc(120ms + var(--i) * 110ms);
}

/* a stamped space is a stamp in the hand: hold to ink it, let go to press it again */
.slot.is-inked {
  cursor: pointer;
  user-select: none;
  -webkit-touch-callout: none;
  touch-action: manipulation;
}

.slot.is-inked > :deep(.visa) {
  grid-area: 1 / 1;
  transition: scale 200ms var(--ease-out);
}

.slot.is-loading > :deep(.visa:not(.smudge)) {
  scale: 1.07;
}

.slot.is-inked > :deep(.visa.smudge) {
  filter: blur(0.6px);
  animation: none;
}

@keyframes slam {
  from {
    opacity: 0;
    transform: scale(1.7);
  }
}

/* the last space: an official seal once every stop is stamped */
.seal {
  display: grid;
  place-items: center;
  min-height: 7.5rem;
  border: 2px dashed rgb(61 64 72 / 0.2);
  border-radius: 50%;
  text-align: center;
}

/* the letter spacing comes from the footer strip, so the line is measured wider */
.seal__hint {
  max-width: 18ch;
  padding-inline: var(--space-2);
  font-size: 0.8125rem;
  line-height: 1.4;
  opacity: 0.6;
}

.seal.is-sealed {
  border: 4px double #b8892a;
  rotate: -6deg;
  animation: slam 300ms var(--ease-out) both;
  animation-delay: 700ms;
}

.seal__text {
  color: #b8892a;
  font-family: var(--font-board);
  font-size: 1.125rem;
  font-weight: 800;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

.book__actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-3);
}

.book__close {
  min-height: 48px;
  padding: var(--space-2) var(--space-6);
  border: 0;
  background: transparent;
  box-shadow: inset 0 0 0 2px #e7c66b;
  color: #e7c66b;
  font-family: var(--font-board);
  font-size: 1.0625rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  cursor: pointer;
  transition: background-color var(--dur-fast) var(--ease-out);
}

.book__close:hover {
  background: rgb(231 198 107 / 0.12);
}

@media (max-width: 600px) {
  .book__cover {
    padding: var(--space-4);
  }

  .book__spread {
    grid-template-columns: 1fr;
  }

  .page:first-child,
  .page:last-child {
    box-shadow: none;
  }

  .page + .page {
    border-top: 2px dashed rgb(61 64 72 / 0.25);
  }
}

@media (prefers-reduced-motion: reduce) {
  .book[open] {
    animation: none;
  }

  .slot.is-inked :deep(.visa),
  .seal.is-sealed {
    animation: none;
  }
}
</style>
