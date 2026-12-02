<script setup lang="ts">
import { CATEGORY_LABELS, type ProjectCategory } from '@/types/project'

type Filter = ProjectCategory | 'all'

defineProps<{ categories: ProjectCategory[]; counts: Record<string, number> }>()
const model = defineModel<Filter>({ required: true })
</script>

<template>
  <div class="filter" role="group" aria-label="Filtrar por plataforma">
    <button type="button" :aria-pressed="model === 'all'" @click="model = 'all'">
      Todos <span class="filter__count">{{ counts.all }}</span>
    </button>
    <button
      v-for="category in categories"
      :key="category"
      type="button"
      :aria-pressed="model === category"
      @click="model = category"
    >
      {{ CATEGORY_LABELS[category] }} <span class="filter__count">{{ counts[category] }}</span>
    </button>
  </div>
</template>

<style scoped>
.filter {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
}

/* each platform is a small black sign with its own lamp */
button {
  display: inline-flex;
  align-items: center;
  gap: 0.6em;
  min-height: 48px;
  padding: var(--space-2) var(--space-4);
  border: 0;
  background: var(--board);
  color: var(--letter-dim);
  font-family: var(--font-board);
  font-size: 1.0625rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  cursor: pointer;
  transition:
    color var(--dur-fast) var(--ease-out),
    background-color var(--dur-fast) var(--ease-out);
}

button::before {
  content: '';
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: #34363a;
  transition: background-color var(--dur-fast) var(--ease-out);
}

button:hover {
  color: var(--letter);
  background: #1a1b1d;
}

button[aria-pressed='true'] {
  color: var(--letter);
}

button[aria-pressed='true']::before {
  background: var(--amber);
}

button:focus-visible {
  outline: 3px solid var(--amber);
  outline-offset: 0;
  box-shadow: 0 0 0 6px var(--ink);
}

.filter__count {
  color: var(--amber);
  font-variant-numeric: tabular-nums;
}

/* phones: one row of signs that scrolls sideways, edge to edge */
@media (max-width: 600px) {
  .filter {
    flex-wrap: nowrap;
    margin-inline: calc(-1 * var(--gutter));
    padding: 0 var(--gutter) var(--space-2);
    overflow-x: auto;
    scroll-padding-inline: var(--gutter);
    scroll-snap-type: x proximity;
    scrollbar-width: thin;
  }

  button {
    flex: none;
    scroll-snap-align: start;
  }
}
</style>
