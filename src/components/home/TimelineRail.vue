<script lang="ts">
let introPlayed = false
</script>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { career, type Stage } from '@/data/career'
import { AREA_LABELS, certificates, type Certificate } from '@/data/certificates'
import {
  CATEGORY_LABELS,
  CATEGORY_LINES,
  CONTEXT_LABELS,
  STATUS_LABELS,
  type Project,
} from '@/types/project'
import { formatMonth, formatRange, toMonthIndex } from '@/utils/date'
import {
  compactPct,
  FIRST_YEAR,
  placeProjects,
  railEnd as end,
  railPct,
  railSpan,
  spread,
} from '@/utils/rail'

const props = defineProps<{ projects: Project[] }>()

// phones get a squeezed 2020-22 so the whole path fits without scrolling
const compact = ref(false)
let media: MediaQueryList | undefined
const syncMedia = () => (compact.value = !!media?.matches)
onMounted(() => {
  media = window.matchMedia?.('(max-width: 800px)')
  syncMedia()
  media?.addEventListener('change', syncMedia)
})
onBeforeUnmount(() => media?.removeEventListener('change', syncMedia))

const pct = computed(() => (compact.value ? compactPct : railPct))

const lines = computed(() =>
  placeProjects(props.projects, pct.value).map(({ project, x, height }, i) => ({
    project,
    style: {
      left: `${x}%`,
      '--h': `${height}%`,
      '--c': CATEGORY_LINES[project.category],
      '--i': i,
    },
  })),
)

// the lines draw in once per visit, not every time you come back home
const intro = !introPlayed
introPlayed = true

const percent = ({ left, width }: { left: number; width: number }) => ({
  left: `${left}%`,
  width: `${width}%`,
})

// stages in a row with the same label (Grestel) share one mark under the rail
const track = career.reduce<{ label: string; from: string; to: string; stages: Stage[] }[]>(
  (acc, stage) => {
    const last = acc[acc.length - 1]
    if (last?.label === stage.label) {
      last.to = stage.to
      last.stages.push(stage)
    } else acc.push({ label: stage.label, from: stage.from, to: stage.to, stages: [stage] })
    return acc
  },
  [],
)
const trackMarks = computed(() =>
  track.map((mark) => ({
    ...mark,
    current: mark.stages.some((s) => s.current),
    style: percent(railSpan(mark.from, mark.to, pct.value)),
  })),
)

// jobs outside of tech: a quiet band so 2024-25 doesn't read as empty
const offTech = computed(() =>
  career
    .filter((s) => s.offTech)
    .map((stage) => ({ stage, style: percent(railSpan(stage.from, stage.to, pct.value)) })),
)

const certMarks = computed(() =>
  spread(certificates, (c) => c.issuedAt, pct.value).map(({ item, x }) => ({
    cert: item,
    style: { left: `${x}%` },
  })),
)

const current = career.find((s) => s.current) ?? career[career.length - 1]!
const currentX = computed(() => `${pct.value(toMonthIndex(current.from) + 0.5)}%`)

// skip a year label when the squeezed scale puts it on top of the last one
const years = computed(() => {
  const all = Array.from({ length: Math.floor((end - 1) / 12) - FIRST_YEAR + 1 }, (_, i) => ({
    year: FIRST_YEAR + i,
    x: pct.value((FIRST_YEAR + i) * 12),
  }))
  let lastX = -Infinity
  return all
    .filter(({ x }) => {
      if (x - lastX < 9) return false
      lastX = x
      return true
    })
    .map(({ year, x }) => ({ year, left: `${x}%` }))
})

const active = ref<Project | Stage | Certificate | null>(null)

const readout = computed(() => {
  const item = active.value ?? current
  if ('issuer' in item) {
    return {
      title: item.title,
      meta: `Certificado · ${item.issuer} · ${formatMonth(item.issuedAt)}`,
      text: item.note ?? AREA_LABELS[item.area],
      color: 'var(--bone-muted)',
      current: false,
    }
  }
  if ('slug' in item) {
    return {
      title: item.title,
      meta: [
        CATEGORY_LABELS[item.category],
        CONTEXT_LABELS[item.context],
        formatRange(item.startedAt, item.endedAt),
      ].join(' · '),
      text: item.summary,
      color: CATEGORY_LINES[item.category],
      current: false,
    }
  }
  return {
    title: item.title,
    // just the company, the full place is on /sobre
    meta: `${item.place.split(',')[0]} · ${formatRange(item.from, item.to)}`,
    text: item.note ?? '',
    color: item.current ? 'var(--em-sodium)' : item.offTech ? 'var(--bone-faint)' : 'var(--bone)',
    current: !!item.current,
  }
})

const lineLabel = (p: Project) =>
  `${p.title}, ${CATEGORY_LABELS[p.category]}, ${formatRange(p.startedAt, p.endedAt)}, ${STATUS_LABELS[p.status]}`
</script>

<template>
  <section
    class="rail"
    :class="{ 'has-active': active, 'is-intro': intro }"
    :style="{ '--n': lines.length }"
    aria-labelledby="rail-title"
  >
    <h2 id="rail-title" class="sr-only">Trajetória e projetos, de {{ FIRST_YEAR }} até hoje</h2>

    <div
      class="rail__readout"
      :class="{ 'is-current': readout.current }"
      :style="{ '--c': readout.color }"
      aria-hidden="true"
    >
      <p class="rail__readout-title">{{ readout.title }}</p>
      <p class="rail__readout-meta label">{{ readout.meta }}</p>
      <p class="rail__readout-text">{{ readout.text }}</p>
    </div>

    <div class="rail__body">
      <ol class="rail__work" aria-label="Trabalhos fora de TI">
        <li
          v-for="{ stage, style } in offTech"
          :key="stage.from"
          :class="{ 'is-active': active === stage }"
          :style="style"
          @mouseenter="active = stage"
          @mouseleave="active = null"
        >
          <span class="sr-only">
            {{ stage.title }}, {{ stage.place }}, {{ formatRange(stage.from, stage.to) }}
          </span>
        </li>
      </ol>

      <ol class="rail__lines" aria-label="Projetos por data">
        <li v-for="{ project, style } in lines" :key="project.slug" :style="style">
          <RouterLink
            :to="{ name: 'project-detail', params: { slug: project.slug } }"
            class="rail__line"
            :class="{
              'is-active': active === project,
              'is-open': project.status === 'em-andamento',
            }"
            :aria-label="lineLabel(project)"
            @mouseenter="active = project"
            @mouseleave="active = null"
            @focus="active = project"
            @blur="active = null"
          />
        </li>
      </ol>
      <ol class="rail__certs" aria-label="Certificados">
        <li
          v-for="{ cert, style } in certMarks"
          :key="cert.title"
          :class="{ 'is-active': active === cert }"
          :style="style"
          @mouseenter="active = cert"
          @mouseleave="active = null"
        >
          <span class="sr-only">
            {{ cert.title }}, {{ cert.issuer }}, {{ formatMonth(cert.issuedAt) }}
          </span>
        </li>
      </ol>
      <span
        class="rail__now"
        :class="{ 'is-active': !active || active === current }"
        :style="{ left: currentX }"
        aria-hidden="true"
      />

      <div class="rail__axis" aria-hidden="true">
        <span v-for="y in years" :key="y.year" class="rail__year" :style="{ left: y.left }">
          {{ y.year }}
        </span>
        <span class="rail__year rail__year--today">hoje</span>
      </div>

      <ol class="rail__stages" aria-label="Trajetória">
        <li
          v-for="mark in trackMarks"
          :key="mark.from"
          :class="{ 'is-current': mark.current }"
          :style="mark.style"
          @mouseenter="active = mark.stages[mark.stages.length - 1]!"
          @mouseleave="active = null"
        >
          <span aria-hidden="true">{{ mark.label }}</span>
          <span v-for="stage in mark.stages" :key="stage.from" class="sr-only">
            {{ stage.title }}, {{ stage.place }}, {{ formatRange(stage.from, stage.to) }}.
          </span>
        </li>
      </ol>
    </div>
  </section>
</template>

<style scoped>
.rail {
  --band: 150px;
  position: relative;
}

/* sits over the empty school years (2020-22), so the rail stays in the first screen */
.rail__readout {
  position: absolute;
  z-index: 1;
  top: 0;
  left: 0;
  width: min(34%, 24rem);
  max-height: var(--band);
  overflow: hidden;
  padding-left: var(--space-4);
  border-left: 2px solid var(--c);
  transition: border-color var(--dur-fast) var(--ease-out);
}

/* the current stage keeps the doubled line */
.rail__readout.is-current {
  border-left-width: 1px;
}

.rail__readout.is-current::before {
  content: '';
  position: absolute;
  inset: 0 auto 0 2px;
  width: 1px;
  background: var(--c);
}

.rail__readout-title {
  font-family: var(--font-display);
  font-size: var(--text-lg);
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.02em;
  line-height: 1.2;
}

.rail__readout-meta {
  margin-top: var(--space-1);
  max-width: none;
}

.rail__readout-text {
  display: -webkit-box;
  margin-top: var(--space-2);
  overflow: hidden;
  color: var(--bone-muted);
  font-size: var(--text-sm);
  line-height: 1.45;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
}

.rail__body {
  position: relative;
  padding-bottom: var(--space-2);
}

.rail__lines {
  position: relative;
  height: var(--band);
  margin: 0;
  padding: 0;
  list-style: none;
  pointer-events: none;
}

/* the baseline runs edge to edge of the screen; marks stay in the container */
.rail__lines::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 1px;
  border-image-source: conic-gradient(var(--bone) 0 0);
  border-image-slice: 0 fill;
  border-image-outset: 0 100vw;
}

.rail__lines li {
  pointer-events: auto;
}

.rail__lines li {
  position: absolute;
  top: 0;
  bottom: 0;
}

.rail__line {
  position: absolute;
  top: 0;
  bottom: 0;
  left: -5px;
  width: 10px;
}

.rail__line::before {
  content: '';
  position: absolute;
  left: 4px;
  bottom: 0;
  width: 2px;
  height: var(--h);
  background: var(--c);
  transition: opacity var(--dur-fast) var(--ease-out);
}

.rail__line.is-open::before {
  background: repeating-linear-gradient(to top, var(--c) 0 6px, transparent 6px 10px);
}

.rail__line:focus-visible {
  outline-offset: 2px;
}

.has-active .rail__line:not(.is-active)::before,
.has-active .rail__now:not(.is-active) {
  opacity: 0.28;
}

/* off-tech work: low hatched band, deliberately quiet */
.rail__work {
  position: absolute;
  inset: 0 0 auto;
  height: var(--band);
  margin: 0;
  padding: 0;
  list-style: none;
  pointer-events: none;
}

.rail__work li {
  position: absolute;
  bottom: 1px;
  height: 22px;
  border-top: 1px solid var(--bone-faint);
  border-right: 1px solid var(--char);
  background: repeating-linear-gradient(135deg, rgb(133 129 122 / 0.45) 0 1px, transparent 1px 5px);
  opacity: 0.7;
  pointer-events: auto;
  transition: opacity var(--dur-fast) var(--ease-out);
}

.rail__work li.is-active {
  opacity: 1;
}

.has-active .rail__work li:not(.is-active) {
  opacity: 0.3;
}

/* certificates: small marks sitting on the rail */
.rail__certs {
  position: absolute;
  inset: 0 0 auto;
  height: var(--band);
  margin: 0;
  padding: 0;
  list-style: none;
  pointer-events: none;
}

.rail__certs li {
  position: absolute;
  bottom: -6px;
  width: 12px;
  height: 12px;
  margin-left: -6px;
  pointer-events: auto;
  cursor: default;
}

.rail__certs li::before {
  content: '';
  position: absolute;
  inset: 3px;
  background: var(--char);
  border: 1px solid var(--bone-muted);
  transition:
    opacity var(--dur-fast) var(--ease-out),
    background-color var(--dur-fast) var(--ease-out);
}

.rail__certs li.is-active::before {
  background: var(--bone);
}

.has-active .rail__certs li:not(.is-active)::before {
  opacity: 0.3;
}

.rail__now {
  position: absolute;
  /* the tallest line on the rail: today */
  top: -24px;
  height: calc(var(--band) + 24px);
  width: 1px;
  margin-left: -2px;
  background: var(--em-sodium);
  box-shadow: 3px 0 0 var(--em-sodium);
  pointer-events: none;
  transition: opacity var(--dur-fast) var(--ease-out);
}

.rail__axis {
  position: relative;
  height: 2rem;
}

.rail__year {
  position: absolute;
  top: var(--space-2);
  font-family: var(--font-display);
  font-size: var(--text-label);
  letter-spacing: var(--tracking-label);
  color: var(--bone-muted);
  font-variant-numeric: tabular-nums;
}

.rail__year::before {
  content: '';
  position: absolute;
  left: 0;
  top: calc(-1 * var(--space-2));
  height: 5px;
  width: 1px;
  background: var(--bone);
}

.rail__year--today {
  right: 0;
  text-transform: uppercase;
  color: var(--bone);
}

.rail__year--today::before {
  left: auto;
  right: 0;
}

.rail__stages {
  position: relative;
  height: 2.5rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.rail__stages li {
  position: absolute;
  top: 0;
  padding: var(--space-2) var(--space-2) 0 0;
  border-top: 1px solid var(--bone-faint);
  border-left: 1px solid var(--bone-faint);
  font-family: var(--font-display);
  font-size: var(--text-label);
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--bone-muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.rail__stages li > span:first-child {
  padding-left: var(--space-2);
}

.rail__stages li.is-current {
  border-top-color: var(--em-sodium);
  border-left-color: var(--em-sodium);
  box-shadow:
    inset 0 2px 0 var(--char),
    inset 0 3px 0 var(--em-sodium);
  color: var(--bone);
}

/* phones: the text goes back above the rail and the labels get tighter */
@media (max-width: 800px) {
  .rail {
    --band: 110px;
  }

  .rail__readout {
    position: relative;
    width: auto;
    max-height: none;
    margin-bottom: var(--space-6);
  }

  .rail__year {
    letter-spacing: 0.08em;
  }

  .rail__stages li {
    font-size: 0.6875rem;
    letter-spacing: 0.04em;
  }

  .rail__stages li > span:first-child {
    padding-left: var(--space-1);
  }
}

/* first visit: lines draw up from the rail, oldest to newest, then today's line */
.is-intro .rail__line::before {
  animation: rail-draw 520ms var(--ease-out) both;
  animation-delay: calc(var(--i) * 30ms);
}

.is-intro .rail__now {
  animation: rail-draw 520ms var(--ease-out) both;
  animation-delay: calc(var(--n) * 30ms);
}

.is-intro .rail__work li,
.is-intro .rail__certs li::before {
  animation: rail-fade 400ms var(--ease-out) both;
  animation-delay: 200ms;
}

@keyframes rail-draw {
  from {
    clip-path: inset(100% 0 0 0);
  }
  to {
    clip-path: inset(0);
  }
}

@keyframes rail-fade {
  from {
    opacity: 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  .rail__line::before,
  .rail__now,
  .rail__readout {
    transition: none;
  }

  .is-intro .rail__line::before,
  .is-intro .rail__now,
  .is-intro .rail__work li,
  .is-intro .rail__certs li::before {
    animation: none;
  }
}
</style>
