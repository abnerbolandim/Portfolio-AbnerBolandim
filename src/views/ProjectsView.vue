<script setup lang="ts">
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import SplitFlap from '@/components/board/SplitFlap.vue'
import DepartureBoard from '@/components/board/DepartureBoard.vue'
import ProjectFilter from '@/components/projects/ProjectFilter.vue'
import { useProjectsStore } from '@/stores/projects'
import { CATEGORY_LABELS } from '@/types/project'
import { projectRows } from '@/utils/board'

const store = useProjectsStore()
const { projects, selectedCategory, filteredProjects, availableCategories } = storeToRefs(store)

const counts = computed(() => {
  const result: Record<string, number> = { all: projects.value.length }
  for (const p of projects.value) result[p.category] = (result[p.category] ?? 0) + 1
  return result
})

const rows = computed(() => projectRows(filteredProjects.value))

// the small board over the list flips to the chosen platform and its count
const headline = computed(() => {
  const n = filteredProjects.value.length
  const platform =
    selectedCategory.value === 'all' ? 'Todos' : CATEGORY_LABELS[selectedCategory.value]
  return [{ text: platform, amber: true }, { text: `${n} ${n === 1 ? 'projeto' : 'projetos'}` }]
})
</script>

<template>
  <section aria-labelledby="projects-title">
    <h1 id="projects-title" class="projects__title">Projetos</h1>
    <p class="projects__intro">
      Do primeiro site feito na ETEC ao KodaPet. Os mais novos vêm primeiro.
    </p>

    <div class="projects__board" aria-hidden="true">
      <SplitFlap :segments="headline" />
    </div>

    <ProjectFilter
      v-model="selectedCategory"
      :categories="availableCategories"
      :counts="counts"
      class="projects__filter"
    />
    <p class="sr-only" aria-live="polite">{{ filteredProjects.length }} projetos na lista</p>

    <DepartureBoard
      :key="selectedCategory"
      :rows="rows"
      :columns="['Início', 'Projeto', 'Plataforma', 'Status']"
      labelledby="projects-title"
    />
  </section>
</template>

<style scoped>
.projects__title {
  color: var(--ink);
  font-family: var(--font-board);
  font-size: clamp(3.5rem, 9vw, 6rem);
  font-weight: 800;
  line-height: 0.88;
}

.projects__intro {
  margin-top: var(--space-4);
  color: var(--ink-soft);
  font-size: clamp(1.125rem, 1.6vw, 1.375rem);
  font-weight: 500;
}

.projects__board {
  --cell: clamp(18px, 3.4vw, 40px);
  display: inline-block;
  margin-top: var(--space-6);
  padding: clamp(10px, 1.4vw, 16px);
  background: var(--board);
  border: 5px solid var(--steel);
}

.projects__filter {
  margin-block: var(--space-5) var(--space-6);
}
</style>
