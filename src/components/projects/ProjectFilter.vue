<script setup lang="ts">
import { CATEGORY_LABELS, CATEGORY_LINES, type ProjectCategory } from '@/types/project'

type Filter = ProjectCategory | 'all'

defineProps<{ categories: ProjectCategory[]; counts: Record<string, number> }>()
const model = defineModel<Filter>({ required: true })
</script>

<template>
  <div class="filter" role="group" aria-label="Filtrar por categoria">
    <button
      type="button"
      :aria-pressed="model === 'all'"
      :style="{ '--c': 'var(--bone-faint)' }"
      @click="model = 'all'"
    >
      Todos <span class="filter__count">{{ counts.all }}</span>
    </button>
    <button
      v-for="category in categories"
      :key="category"
      type="button"
      :aria-pressed="model === category"
      :style="{ '--c': CATEGORY_LINES[category] }"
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

button {
  display: inline-flex;
  align-items: baseline;
  gap: var(--space-2);
  min-height: 44px;
  padding: var(--space-2) var(--space-4);
  border: 1px solid var(--rule);
  border-left: 2px solid var(--c);
  background: transparent;
  color: var(--bone-muted);
  font-family: var(--font-display);
  font-size: var(--text-sm);
  font-weight: 600;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  cursor: pointer;
  transition:
    color var(--dur-fast) var(--ease-out),
    border-color var(--dur-fast) var(--ease-out);
}

button:hover {
  color: var(--bone);
}

button[aria-pressed='true'] {
  color: var(--bone);
  background: var(--ash);
  border-style: dashed;
  border-left-style: solid;
  border-color: var(--bone-muted);
  border-left-color: var(--c);
}

.filter__count {
  font-weight: 500;
  color: var(--bone-muted);
  font-variant-numeric: tabular-nums;
}
</style>
