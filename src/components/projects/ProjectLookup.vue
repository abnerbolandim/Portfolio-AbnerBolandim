<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import SplitFlap from '@/components/board/SplitFlap.vue'
import DepartureBoard from '@/components/board/DepartureBoard.vue'
import { useProjectsStore } from '@/stores/projects'
import type { Project } from '@/types/project'
import { projectRows } from '@/utils/board'
import { t, tr } from '@/i18n'

defineProps<{ labelledby: string }>()

const store = useProjectsStore()
const SUGGESTIONS = ['C#', 'React', 'Vue', 'TypeScript', 'Flutter', 'Python']

const typed = ref('')
// the board waits for a pause in typing, so it flips once per word and not per letter
const query = ref('')
let pause: ReturnType<typeof setTimeout> | undefined
watch(typed, (value) => {
  clearTimeout(pause)
  pause = setTimeout(() => (query.value = value.trim()), 300)
})
onBeforeUnmount(() => clearTimeout(pause))

function pick(tech: string) {
  clearTimeout(pause)
  typed.value = query.value.toLowerCase() === tech.toLowerCase() ? '' : tech
  query.value = typed.value
}

// "vue" finds Vue 3, "net" finds .NET, accents and case don't matter
const plain = (text: string) => text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

const matches = (project: Project, q: string) =>
  project.technologies.some((tech) => plain(tech).includes(q)) ||
  plain(tr(project, 'title')).includes(q)

const results = computed(() => {
  const q = plain(query.value)
  return q ? store.projects.filter((p) => matches(p, q)) : store.featuredProjects
})

const rows = computed(() => projectRows(results.value))

const count = computed(() => {
  const n = results.value.length
  return t(n === 1 ? 'projects.one' : 'projects.many', { n })
})
</script>

<template>
  <div class="lookup">
    <form class="lookup__kiosk" role="search" @submit.prevent>
      <label for="lookup-input" class="lookup__label">{{ t('lookup.label') }}</label>
      <div class="lookup__line">
        <span class="lookup__arrow" aria-hidden="true">▸</span>
        <input
          id="lookup-input"
          v-model="typed"
          type="search"
          class="lookup__input"
          :placeholder="t('lookup.placeholder')"
          autocomplete="off"
          spellcheck="false"
          maxlength="24"
        />
        <span class="lookup__count" aria-hidden="true">
          <SplitFlap
            :segments="[
              {
                text: query ? count : t('lookup.featured'),
                amber: !!query && results.length > 0,
                red: !!query && results.length === 0,
              },
            ]"
          />
        </span>
      </div>
      <ul class="lookup__chips" :aria-label="t('lookup.suggestions')">
        <li v-for="tech in SUGGESTIONS" :key="tech">
          <button
            type="button"
            class="lookup__chip"
            :aria-pressed="query.toLowerCase() === tech.toLowerCase()"
            @click="pick(tech)"
          >
            {{ tech }}
          </button>
        </li>
      </ul>
    </form>

    <p class="sr-only" aria-live="polite">
      {{ query ? t('lookup.found', { n: results.length, q: query }) : '' }}
    </p>

    <DepartureBoard
      v-if="rows.length"
      :key="query"
      :rows="rows"
      :columns="[t('board.start'), t('board.project'), t('board.platform'), t('board.status')]"
      :labelledby="labelledby"
    />
    <p v-else class="lookup__none">
      <SplitFlap :segments="[{ text: t('lookup.none'), red: true }]" />
      <span class="lookup__hint">{{ t('lookup.hint', { q: query }) }}</span>
    </p>
  </div>
</template>

<style scoped>
/* the inquiry kiosk: a black strip where you type the destination */
.lookup__kiosk {
  display: grid;
  gap: var(--space-3);
  margin-bottom: var(--space-4);
  padding: var(--space-4) var(--space-5);
  background: var(--board);
  border: 6px solid var(--steel);
}

.lookup__label {
  color: var(--letter-dim);
  font-family: var(--font-board);
  font-size: 0.875rem;
  font-weight: 700;
  letter-spacing: 0.22em;
  text-transform: uppercase;
}

.lookup__line {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2) var(--space-4);
}

.lookup__arrow {
  color: var(--amber);
  font-size: 1.5rem;
}

.lookup__input {
  flex: 1 1 14rem;
  min-width: 0;
  min-height: 52px;
  padding: 0 var(--space-3);
  border: 0;
  border-bottom: 3px solid var(--steel);
  background: var(--flap);
  color: var(--letter);
  caret-color: var(--amber);
  font-family: var(--font-board);
  font-size: clamp(1.5rem, 3vw, 2.25rem);
  font-weight: 800;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  transition: border-color var(--dur-fast) var(--ease-out);
}

.lookup__input::placeholder {
  color: var(--letter-dim);
}

.lookup__input:focus {
  outline: none;
  border-bottom-color: var(--amber);
}

.lookup__input:focus-visible {
  box-shadow: 0 0 0 3px var(--amber);
}

/* room for the longest count, so the field never jumps as it flips */
.lookup__count {
  --cell: clamp(16px, 2vw, 24px);
  min-width: calc(var(--cell) * 12);
}

.lookup__chips {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
  padding: 0;
  list-style: none;
}

.lookup__chip {
  min-height: 40px;
  padding: 0 var(--space-3);
  border: 0;
  background: var(--flap);
  color: var(--letter);
  font-family: var(--font-board);
  font-size: 1rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  cursor: pointer;
  transition:
    background-color var(--dur-fast) var(--ease-out),
    color var(--dur-fast) var(--ease-out);
}

.lookup__chip:hover {
  background: var(--steel-dark);
}

.lookup__chip[aria-pressed='true'] {
  background: var(--amber);
  color: var(--dark-ink);
}

.lookup__chip:active {
  transform: scale(0.97);
}

/* nothing found: a cancelled sign, and a hint to try something else */
.lookup__none {
  --cell: clamp(16px, 2.4vw, 28px);
  display: grid;
  justify-items: start;
  gap: var(--space-3);
  max-width: none;
  padding: var(--space-5);
  background: var(--board);
}

.lookup__hint {
  color: var(--letter-dim);
  font-size: 1.125rem;
}
</style>
