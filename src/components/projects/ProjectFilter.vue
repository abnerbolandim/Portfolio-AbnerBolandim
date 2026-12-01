<script setup lang="ts">
import { CATEGORY_LABELS, type ProjectCategory } from '@/types/project'

type Filter = ProjectCategory | 'all'

defineProps<{ categories: ProjectCategory[] }>()
const model = defineModel<Filter>({ required: true })
</script>

<template>
  <div class="filter" role="group" aria-label="Filtrar por tecnologia">
    <button type="button" :class="{ active: model === 'all' }" @click="model = 'all'">Todos</button>
    <button
      v-for="category in categories"
      :key="category"
      type="button"
      :class="{ active: model === category }"
      @click="model = category"
    >
      {{ CATEGORY_LABELS[category] }}
    </button>
  </div>
</template>

<style scoped>
.filter {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 24px;
}

button {
  padding: 6px 16px;
  border: 1px solid var(--color-border);
  border-radius: 999px;
  background: transparent;
  color: var(--color-muted);
  font: inherit;
  cursor: pointer;
}

button.active,
button:hover {
  border-color: var(--color-accent);
  color: var(--color-accent);
}
</style>
