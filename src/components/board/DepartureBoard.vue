<script setup lang="ts">
import { ref, type ComponentPublicInstance } from 'vue'
import { RouterLink, type RouteLocationRaw } from 'vue-router'
import SplitFlap from './SplitFlap.vue'
import BoardMonitor from './BoardMonitor.vue'
import { monitorStatic } from '@/audio/flapSound'

export type StatusTone = 'now' | 'done' | 'off' | 'planned'

export interface DepartureRow {
  id: string
  time: string
  destination: string
  /** smaller line under the destination, e.g. the company */
  detail?: string
  place: string
  status: string
  tone: StatusTone
  to?: RouteLocationRaw
  /** screenshot shown on the monitor while the row is pointed at */
  image?: string
  /** or, with no screenshot, a few lines of text on the monitor */
  info?: { period: string; text?: string }
}

defineProps<{
  rows: DepartureRow[]
  /** column heads: time, destination, place, status */
  columns: [string, string, string, string]
  labelledby?: string
}>()

const MONITOR_WIDTH = 360
const wrap = ref<HTMLElement>()
const preview = ref<{
  image?: string
  info?: DepartureRow['info']
  title: string
  x: number
  y: number
}>()

// the row the pointer comes into turns its status flaps, like a sign lighting up
const flaps = new Map<string, { shuffle: () => void }>()
const keep = (id: string) => (el: Element | ComponentPublicInstance | null) => {
  if (el) flaps.set(id, el as unknown as { shuffle: () => void })
  else flaps.delete(id)
}
function enter(row: DepartureRow, event: PointerEvent) {
  if (event.pointerType === 'mouse') flaps.get(row.id)?.shuffle()
  point(row, event)
}

// only a mouse on a wide screen gets the monitor; touch and phones keep the plain list
function point(row: DepartureRow, event: PointerEvent) {
  const box = wrap.value?.getBoundingClientRect()
  const wide = window.matchMedia?.('(min-width: 721px)').matches ?? true
  if ((!row.image && !row.info) || !box || event.pointerType !== 'mouse' || !wide) {
    preview.value = undefined
    return
  }
  const rowTop = (event.currentTarget as HTMLElement).getBoundingClientRect().top
  const x = Math.min(
    Math.max(event.clientX - box.left - MONITOR_WIDTH / 2, 0),
    box.width - MONITOR_WIDTH,
  )
  if (preview.value?.title !== row.destination) monitorStatic()
  preview.value = {
    image: row.image,
    info: row.image ? undefined : row.info,
    title: row.destination,
    x,
    y: rowTop - box.top,
  }
}
</script>

<template>
  <div ref="wrap" class="board-wrap">
    <table class="board" :aria-labelledby="labelledby" @pointerleave="preview = undefined">
      <thead>
        <tr>
          <th scope="col">{{ columns[0] }}</th>
          <th scope="col">{{ columns[1] }}</th>
          <th scope="col">{{ columns[2] }}</th>
          <th scope="col">{{ columns[3] }}</th>
        </tr>
      </thead>
      <!-- when the order changes, rows slide to their new place -->
      <TransitionGroup tag="tbody" name="board-row">
        <tr
          v-for="(row, i) in rows"
          :key="row.id"
          :class="`is-${row.tone}`"
          @pointerenter="enter(row, $event)"
          @pointermove="point(row, $event)"
        >
          <td class="board__time">{{ row.time }}</td>
          <td class="board__destination">
            <RouterLink v-if="row.to" :to="row.to" class="board__link">{{
              row.destination
            }}</RouterLink>
            <template v-else>{{ row.destination }}</template>
            <span v-if="row.detail" class="board__detail">{{ row.detail }}</span>
          </td>
          <td class="board__place">{{ row.place }}</td>
          <td class="board__status">
            <SplitFlap
              :ref="keep(row.id)"
              :segments="[
                {
                  text: row.status,
                  amber: row.tone === 'now',
                  dim: row.tone === 'off' || row.tone === 'planned',
                },
              ]"
              when="visible"
              :delay="i * 120"
            />
          </td>
        </tr>
      </TransitionGroup>
    </table>
    <BoardMonitor v-if="preview" v-bind="preview" />
  </div>
</template>

<style scoped>
.board-wrap {
  position: relative;
}

.board {
  width: 100%;
  border-collapse: separate;
  border-spacing: 0 4px;
  font-family: var(--font-board);
  text-transform: uppercase;
}

th {
  padding: 0 var(--space-4) var(--space-1);
  color: var(--ink-soft);
  font-size: 0.875rem;
  font-weight: 700;
  letter-spacing: 0.22em;
  text-align: left;
}

/* the first column leaves room for the row lamp */
th:first-child {
  padding-left: calc(var(--space-4) + 22px);
}

tr {
  position: relative;
}

td {
  padding: var(--space-3) var(--space-4);
  background: var(--board);
  color: var(--letter);
  font-size: clamp(1.125rem, 1.6vw, 1.625rem);
  font-weight: 700;
  letter-spacing: 0.04em;
  line-height: 1.15;
  vertical-align: top;
  transition: background-color var(--dur-fast) var(--ease-out);
}

tbody tr:hover td,
tbody tr:focus-within td {
  background: var(--board-hover);
}

/* with a mouse on the board, the other rows dim so the one pointed at stands out */
@media (hover: hover) and (pointer: fine) {
  tbody td {
    transition:
      background-color var(--dur-fast) var(--ease-out),
      filter 200ms var(--ease-out);
  }

  /* darker, not see-through: the board stays black behind the letters */
  tbody:hover tr:not(:hover) td {
    filter: brightness(0.45);
  }
}

.board__time {
  position: relative;
  padding-left: calc(var(--space-4) + 22px);
  white-space: nowrap;
  font-variant-numeric: tabular-nums;
}

/* each row's lamp: dark at rest, lit on hover or focus, amber while current */
.board__time::before {
  content: '';
  position: absolute;
  left: var(--space-4);
  top: calc(var(--space-3) + 0.35em);
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: var(--lamp-off);
  transition: background-color var(--dur-fast) var(--ease-out);
}

tbody tr:hover .board__time::before,
tbody tr:focus-within .board__time::before {
  background: var(--letter);
}

tr.is-now .board__time::before {
  background: var(--amber);
  /* two pulses, then the lamp stays lit */
  animation: lamp 2.4s ease-in-out 2;
}

@keyframes lamp {
  50% {
    opacity: 0.35;
  }
}

.board__link {
  color: inherit;
  text-decoration: none;
}

/* the whole row is the link's hit area */
.board__link::after {
  content: '';
  position: absolute;
  inset: 0;
}

/* the row shows the focus, not the link inside it */
.board__link:focus-visible {
  outline: none;
  box-shadow: none;
}

/* keyboard focus frames the whole row in amber */
tbody tr:has(.board__link:focus-visible) td {
  background: var(--board-hover);
  box-shadow:
    inset 0 4px 0 var(--amber),
    inset 0 -4px 0 var(--amber);
}

tbody tr:has(.board__link:focus-visible) td:first-child {
  box-shadow:
    inset 4px 0 0 var(--amber),
    inset 0 4px 0 var(--amber),
    inset 0 -4px 0 var(--amber);
}

tbody tr:has(.board__link:focus-visible) td:last-child {
  box-shadow:
    inset -4px 0 0 var(--amber),
    inset 0 4px 0 var(--amber),
    inset 0 -4px 0 var(--amber);
}

.board__detail {
  display: block;
  margin-top: 2px;
  color: var(--letter-dim);
  font-size: 0.75em;
  letter-spacing: 0.08em;
}

.board__place {
  color: var(--letter);
}

/* the status column is real flaps; they rattle into place when the board comes into view */
.board__status {
  --cell: 1.3rem;
  /* room for the longest status, so a swap like EMBARQUE / FALE COMIGO never moves the columns */
  min-width: calc(var(--cell) * 13 + 2 * var(--space-4));
  padding-top: calc(var(--space-3) - 3px);
}

.board__status :deep(.flaps__row) {
  flex-wrap: nowrap;
}

/* small flaps read better a step lighter */
.board__status :deep(.flap) {
  font-weight: 700;
}

@media (max-width: 720px) {
  thead {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
  }

  tbody tr {
    display: grid;
    grid-template-columns: 6.75rem 1fr;
    margin-bottom: 4px;
    background: var(--board);
  }

  td {
    padding: var(--space-1) var(--space-4);
    background: transparent;
  }

  tbody tr:hover td,
  tbody tr:focus-within td {
    background: transparent;
  }

  .board__time {
    padding-top: var(--space-3);
  }

  .board__time::before {
    top: calc(var(--space-3) + 0.35em);
  }

  .board__destination {
    padding-top: var(--space-3);
  }

  .board__place {
    grid-column: 2;
    color: var(--letter-dim);
    font-size: 1rem;
  }

  .board__status {
    --cell: 1rem;
    min-width: 0;
    grid-column: 2;
    padding-top: var(--space-1);
    padding-bottom: var(--space-3);
  }
}

@media (prefers-reduced-motion: reduce) {
  tr.is-now .board__time::before {
    animation: none;
  }
}

/* a reordered board: each row slides from its old place to the new one */
.board-row-move {
  transition: transform 450ms var(--ease-in-out);
}

@media (prefers-reduced-motion: reduce) {
  .board-row-move {
    transition: none;
  }
}
</style>
