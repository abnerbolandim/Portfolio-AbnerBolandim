<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { RouterLink } from 'vue-router'
import { stampThud } from '@/audio/flapSound'
import { t } from '@/i18n'
import type { Messages } from '@/i18n/messages'
import { STOPS, visited, type Stop } from '@/utils/passport'
import MilesCard from '@/components/layout/MilesCard.vue'
import PassportBook from '@/components/layout/PassportBook.vue'

const book = ref<InstanceType<typeof PassportBook>>()

const LABELS: Record<Stop, keyof Messages> = {
  departures: 'nav.departures',
  projects: 'nav.projects',
  project: 'passport.project',
  journey: 'nav.journey',
  contact: 'nav.contact',
}
// each stamp lands a little crooked, like a real one
const TILTS = ['-6deg', '4deg', '-3deg', '7deg', '-5deg']

// a stamp earned off screen waits, and lands when the passport comes into view
const shown = ref<Stop[]>([...visited.value])
const complete = computed(() => shown.value.length === STOPS.length)
const root = ref<HTMLElement>()
let onScreen = false
let observer: IntersectionObserver | undefined
const timers: ReturnType<typeof setTimeout>[] = []

function land() {
  if (!onScreen) return
  const fresh = visited.value.filter((s) => !shown.value.includes(s))
  fresh.forEach((stop, i) => {
    timers.push(
      setTimeout(
        () => {
          shown.value = [...shown.value, stop]
          stampThud()
        },
        250 + i * 220,
      ),
    )
  })
}

onMounted(() => {
  if (typeof IntersectionObserver === 'undefined') {
    shown.value = [...visited.value]
    return
  }
  observer = new IntersectionObserver(([entry]) => {
    onScreen = !!entry?.isIntersecting
    land()
  })
  observer.observe(root.value!)
})
onBeforeUnmount(() => {
  observer?.disconnect()
  timers.forEach(clearTimeout)
})
watch(visited, land)
</script>

<template>
  <section ref="root" class="passport" :aria-label="t('passport.label')">
    <!-- the title opens the passport book with every stamp drawn -->
    <button type="button" class="passport__title" aria-haspopup="dialog" @click="book?.open()">
      {{ t('passport.title') }}
      <span class="passport__count">{{ shown.length }}/{{ STOPS.length }}</span>
      <span class="passport__open">{{ t('passport.open') }}</span>
    </button>
    <PassportBook ref="book" />
    <ol class="passport__stamps">
      <li
        v-for="(stop, i) in STOPS"
        :key="stop"
        class="passport__slot"
        :class="{ 'is-stamped': shown.includes(stop) }"
        :style="{ '--tilt': TILTS[i] }"
      >
        <span class="passport__stamp">{{ t(LABELS[stop]) }}</span>
        <span class="sr-only">{{
          shown.includes(stop) ? t('passport.stamped') : t('passport.notYet')
        }}</span>
      </li>
    </ol>
    <Transition name="done">
      <p v-if="complete" class="passport__complete">
        <span class="passport__big">{{ t('passport.complete') }}</span>
        <RouterLink to="/sobre#contato" class="passport__talk">{{ t('passport.talk') }}</RouterLink>
      </p>
    </Transition>
    <div class="passport__miles"><MilesCard /></div>
  </section>
</template>

<style scoped>
/* a strip of passport stamps above the clock band: one per part of the site */
.passport {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-3) var(--space-5);
  padding-block: var(--space-4);
  border-bottom: 2px solid var(--hinge);
}

.passport__title {
  display: inline-flex;
  align-items: center;
  gap: 0.6em;
  min-height: 44px;
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--letter-dim);
  font: inherit;
  letter-spacing: inherit;
  text-transform: inherit;
  cursor: pointer;
  transition: color var(--dur-fast) var(--ease-out);
}

.passport__title:hover {
  color: var(--letter);
}

/* a small tab that says the title can be opened */
.passport__open {
  padding: 1px 6px;
  border: 2px solid currentColor;
  font-size: 0.75rem;
}

.passport__count {
  color: var(--amber);
  font-variant-numeric: tabular-nums;
}

.passport__stamps {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-3);
  padding: 0;
  list-style: none;
}

/* an empty slot is a dashed outline; a stamped one is red ink, set at an angle */
.passport__stamp {
  display: inline-block;
  padding: 4px 10px;
  border: 2px dashed var(--lamp-off);
  /* the outline stays faint; the word keeps enough contrast to be read */
  color: var(--letter-dim);
  font-size: 0.8125rem;
  letter-spacing: 0.14em;
  white-space: nowrap;
}

.is-stamped .passport__stamp {
  border: 2px solid var(--signal-red);
  color: var(--signal-red);
  rotate: var(--tilt);
  animation: thunk 200ms var(--ease-out);
}

@keyframes thunk {
  from {
    transform: scale(1.6);
    opacity: 0;
  }
}

.passport__complete {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2) var(--space-4);
  max-width: none;
  margin-left: auto;
}

/* the miles sit at the far end of the strip */
.passport__miles {
  margin-left: auto;
}

@media (max-width: 600px) {
  .passport__miles {
    margin-left: 0;
  }
}

.passport__big {
  padding: 4px 12px;
  border: 3px double var(--amber);
  color: var(--amber);
  font-size: 1.0625rem;
  rotate: -3deg;
}

.passport__talk {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  color: var(--letter);
  text-decoration: underline;
  text-decoration-color: var(--amber);
  text-decoration-thickness: 2px;
  text-underline-offset: 0.3em;
}

.passport__talk:hover {
  color: var(--amber);
}

.done-enter-active {
  transition:
    transform 220ms var(--ease-out),
    opacity 220ms var(--ease-out);
}

.done-enter-from {
  transform: scale(1.3);
  opacity: 0;
}

@media (max-width: 720px) {
  .passport__complete {
    margin-left: 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  .is-stamped .passport__stamp {
    animation: none;
  }

  .done-enter-active {
    transition: opacity 150ms ease;
  }

  .done-enter-from {
    transform: none;
  }
}
</style>
