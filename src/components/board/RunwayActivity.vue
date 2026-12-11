<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import SplitFlap from './SplitFlap.vue'
import saved from '@/data/githubActivity.json'
import {
  activeDays,
  activityDays,
  busiest,
  busiestWeek,
  longestStreak,
  monthStarts,
  monthTotals,
  toWeeks,
  totalOf,
  weekday,
  type Day,
} from '@/utils/activity'
import { formatMonth } from '@/utils/date'
import { t } from '@/i18n'

const days = activityDays(saved)
const weeks = toWeeks(days)
const starts = monthStarts(weeks)
const total = totalOf(days)
const best = busiest(days)

function dayLabel(date: string, { withWeekday = true, withYear = true } = {}) {
  const [year, month, day] = date.split('-')
  let text = `${day} ${t('months').split(' ')[Number(month) - 1]}`
  if (withYear) text += ` ${year}`
  return withWeekday ? `${t('weekdays').split(' ')[weekday(date)]} ${text}` : text
}

const countLabel = (n: number) =>
  n === 0 ? t('activity.none') : t(n === 1 ? 'activity.one' : 'activity.many', { n })

const pinned = ref<Day>()
const peek = ref<Day>()
const picked = computed(() => peek.value ?? pinned.value)
const readout = computed(() => {
  const day = picked.value ?? best
  if (!day) return ''
  const line = `${dayLabel(day.date)} · ${countLabel(day.count)}`
  return picked.value ? line : `${t('activity.busiest')}: ${line}`
})

const dayAt = (event: Event) => {
  const lamp = (event.target as HTMLElement).closest<HTMLElement>('[data-i]')
  return lamp ? days[Number(lamp.dataset.i)] : undefined
}

function point(event: PointerEvent) {
  if (event.pointerType !== 'touch') peek.value = dayAt(event) ?? peek.value
}

function pin(event: PointerEvent) {
  const day = dayAt(event)
  if (day) pinned.value = day
}

function leave() {
  peek.value = undefined
}

function clear() {
  pinned.value = undefined
  peek.value = undefined
}

const lampsEl = ref<HTMLElement>()
const STEPS: Record<string, number> = { ArrowLeft: -7, ArrowRight: 7, ArrowUp: -1, ArrowDown: 1 }

function walk(event: KeyboardEvent) {
  const last = days.length - 1
  const at = picked.value?.index ?? last
  let next: number | undefined
  if (event.key in STEPS) next = picked.value ? at + STEPS[event.key]! : last
  else if (event.key === 'Home') next = 0
  else if (event.key === 'End') next = last
  else if (event.key === 'Escape') clear()
  else return
  event.preventDefault()
  if (next === undefined) return
  peek.value = undefined
  pinned.value = days[Math.min(Math.max(next, 0), last)]
  lampsEl.value
    ?.querySelector(`[data-i="${pinned.value!.index}"]`)
    ?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' })
}

const dayCount = (n: number) => (n === 1 ? t('activity.dayOne') : t('activity.dayMany', { n }))
const week = busiestWeek(weeks)
const facts = computed<{ label: string; value: string; note?: string }[]>(() => [
  ...(saved.repos ? [{ label: t('activity.repos'), value: String(saved.repos) }] : []),
  { label: t('activity.activeDays'), value: dayCount(activeDays(days)) },
  { label: t('activity.streak'), value: dayCount(longestStreak(days)) },
  ...(week
    ? [
        {
          label: t('activity.week'),
          value: String(week.total),
          note: t('activity.weekOf', {
            date: dayLabel(week.start, { withWeekday: false, withYear: false }),
          }),
        },
      ]
    : []),
])

const months = computed(() => t('months').split(' '))
const totals = computed(() =>
  monthTotals(days).map((m) => `${formatMonth(m.month)}: ${countLabel(m.total)}`),
)

const strip = ref<HTMLElement>()
const hidden = ref({ left: false, right: false })
let edgeFrame = 0

function measureEdges() {
  edgeFrame = 0
  const s = strip.value
  if (!s) return
  const room = 10
  hidden.value = {
    left: s.scrollLeft > room,
    right: s.scrollLeft + s.clientWidth < s.scrollWidth - room,
  }
}

const onStripMove = () => {
  if (!edgeFrame) edgeFrame = requestAnimationFrame(measureEdges)
}
const plate = ref<HTMLElement>()
const lights = ref<'wait' | 'go' | 'done'>('done')
let observer: IntersectionObserver | undefined

onMounted(() => {
  if (strip.value) strip.value.scrollLeft = strip.value.scrollWidth
  measureEdges()
  window.addEventListener('resize', onStripMove, { passive: true })
  if (typeof IntersectionObserver === 'undefined') return
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
  lights.value = 'wait'
  observer = new IntersectionObserver(
    ([entry]) => {
      if (!entry?.isIntersecting) return
      lights.value = 'go'
      observer?.disconnect()
    },
    { threshold: 0.4 },
  )
  observer.observe(plate.value!)
})
onBeforeUnmount(() => {
  observer?.disconnect()
  cancelAnimationFrame(edgeFrame)
  window.removeEventListener('resize', onStripMove)
})
</script>

<template>
  <div ref="plate" class="runway" :data-lights="lights">
    <p class="runway__total">
      <SplitFlap
        :segments="[{ text: String(total), amber: true }, { text: t('activity.period') }]"
        when="visible"
      />
      <span class="sr-only">{{ t('activity.total', { n: total }) }}</span>
    </p>

    <dl class="runway__facts">
      <div v-for="fact in facts" :key="fact.label">
        <dt>{{ fact.label }}</dt>
        <dd>
          {{ fact.value }}
          <small v-if="fact.note" class="runway__note">{{ fact.note }}</small>
        </dd>
      </div>
    </dl>

    <div
      class="runway__window"
      :class="{ 'has-left': hidden.left, 'has-right': hidden.right }"
    >
    <div ref="strip" class="runway__strip" @scroll.passive="onStripMove">
      <div class="runway__grid" :style="{ '--weeks': weeks.length }">
        <span
          v-for="start in starts"
          :key="start.column"
          class="runway__month"
          :class="{ 'is-last': start.column > weeks.length - 4 }"
          :style="{ gridColumn: start.column + 1 }"
          aria-hidden="true"
          >{{ months[start.month] }}</span
        >
        <div
          ref="lampsEl"
          class="runway__lamps"
          role="group"
          tabindex="0"
          :aria-label="t('activity.keys')"
          aria-describedby="runway-readout"
          @pointerover="point"
          @pointerdown="pin"
          @pointerleave="leave"
          @keydown="walk"
          @blur="clear"
        >
          <template v-for="(week, column) in weeks" :key="column">
            <span
              v-for="(day, row) in week"
              :key="`${column}-${row}`"
              class="runway__lamp"
              :class="{ 'is-picked': day && picked?.index === day.index }"
              :data-i="day?.index"
              :data-level="day?.level ?? 'none'"
              :style="{ gridColumn: column + 1, gridRow: row + 1, '--c': column }"
              aria-hidden="true"
            />
          </template>
        </div>
      </div>
    </div>
    </div>

    <p id="runway-readout" class="runway__readout" aria-live="polite">{{ readout }}</p>

    <div class="runway__foot">
      <span class="runway__legend" aria-hidden="true">
        {{ t('activity.less') }}
        <span v-for="level in 5" :key="level" class="runway__lamp" :data-level="level - 1" />
        {{ t('activity.more') }}
      </span>
      <span class="runway__updated">{{
        t('activity.updated', { date: dayLabel(saved.updated, { withWeekday: false }) })
      }}</span>
    </div>

    <ul class="sr-only" :aria-label="t('activity.months')">
      <li v-for="line in totals" :key="line">{{ line }}</li>
    </ul>
  </div>
</template>

<style scoped>
.runway {
  display: grid;
  gap: var(--space-4);
  padding: var(--space-5);
  background: var(--board);
  border: 6px solid var(--steel);
  box-shadow: inset 0 0 0 2px var(--hinge);
  color: var(--letter);
  font-family: var(--font-board);
  font-weight: 700;
}

.runway__total {
  --cell: clamp(18px, 2.6vw, 30px);
  max-width: none;
}

.runway__facts {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(10rem, 1fr));
  gap: 2px;
  background: var(--hinge);
}

.runway__facts div {
  padding: var(--space-2) var(--space-3);
  background: var(--flap);
}

.runway__facts dt {
  color: var(--letter-dim);
  font-size: 0.8125rem;
  letter-spacing: 0.16em;
  text-transform: uppercase;
}

.runway__facts dd {
  margin: 2px 0 0;
  font-size: clamp(1.125rem, 1.8vw, 1.375rem);
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.runway__note {
  display: inline-block;
  white-space: nowrap;
  color: var(--letter-dim);
  font-size: 0.75em;
  letter-spacing: 0.08em;
}

@media (max-width: 600px) {
  .runway__facts {
    grid-template-columns: 1fr 1fr;
  }
}

.runway__window {
  position: relative;
  min-width: 0;
}

.runway__window::before,
.runway__window::after {
  content: '';
  position: absolute;
  z-index: 1;
  top: -8px;
  bottom: -8px;
  width: 40px;
  opacity: 0;
  pointer-events: none;
  transition: opacity var(--dur-fast) var(--ease-out);
}

.runway__window::before {
  left: -8px;
  background: linear-gradient(to right, var(--board), transparent);
}

.runway__window::after {
  right: -8px;
  background: linear-gradient(to left, var(--board), transparent);
}

.runway__window.has-left::before,
.runway__window.has-right::after {
  opacity: 1;
}

.runway__strip {
  margin: -8px;
  padding: 8px;
  overflow-x: auto;
  scrollbar-width: thin;
  scrollbar-color: var(--steel) transparent;
}

.runway__grid {
  display: grid;
  grid-template-columns: repeat(var(--weeks), minmax(10px, 1fr));
  gap: 6px 3px;
  min-width: calc(var(--weeks) * 13px);
}

.runway__month {
  grid-row: 1;
  color: var(--letter-dim);
  font-size: 0.875rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  white-space: nowrap;
}

.runway__month.is-last {
  grid-column-end: -1 !important;
  justify-self: end;
}

.runway__lamps {
  display: grid;
  grid-column: 1 / -1;
  grid-template-columns: subgrid;
  grid-template-rows: repeat(7, auto);
  gap: 3px;
}

.runway__lamps:focus {
  outline: none;
}

.runway__lamps:focus-visible {
  outline: 3px solid var(--amber);
  outline-offset: 4px;
}

.runway__lamp {
  aspect-ratio: 1;
  border-radius: 2px;
  background: var(--flap);
}

.runway__lamp[data-level='none'] {
  background: transparent;
}

.runway__lamp[data-level='1'] {
  background: color-mix(in srgb, var(--amber) 30%, var(--flap));
}

.runway__lamp[data-level='2'] {
  background: color-mix(in srgb, var(--amber) 55%, var(--flap));
}

.runway__lamp[data-level='3'] {
  background: color-mix(in srgb, var(--amber) 80%, var(--flap));
}

.runway__lamp[data-level='4'] {
  background: var(--amber);
  box-shadow: 0 0 6px color-mix(in srgb, var(--amber) 45%, transparent);
}

.runway__lamp.is-picked {
  outline: 2px solid var(--letter);
  outline-offset: 1px;
}

.runway__readout {
  max-width: none;
  min-height: 1.5em;
  color: var(--amber);
  font-size: clamp(1rem, 1.6vw, 1.25rem);
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}

.runway__foot {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: var(--space-2) var(--space-4);
  color: var(--letter-dim);
  font-size: 0.875rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.runway__legend {
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.runway__legend .runway__lamp {
  width: 12px;
}

.runway[data-lights='wait'] .runway__lamps .runway__lamp:not([data-level='0'], [data-level='none']) {
  opacity: 0;
}

.runway[data-lights='go'] .runway__lamps .runway__lamp:not([data-level='0'], [data-level='none']) {
  animation: light-up 240ms var(--ease-out) both;
  animation-delay: calc(var(--c) * 14ms);
}

@keyframes light-up {
  from {
    opacity: 0;
  }
}

@media (max-width: 600px) {
  .runway {
    padding: var(--space-4);
  }
}
</style>
