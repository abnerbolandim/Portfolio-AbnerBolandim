<script setup lang="ts">
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import SplitFlap from '@/components/board/SplitFlap.vue'
import DepartureBoard from '@/components/board/DepartureBoard.vue'
import ProjectFilter from '@/components/projects/ProjectFilter.vue'
import ProjectSort from '@/components/projects/ProjectSort.vue'
import { useProjectsStore } from '@/stores/projects'
import { CATEGORY_LABELS } from '@/types/project'
import { projectRows } from '@/utils/board'
import { lang, t, tr } from '@/i18n'

const store = useProjectsStore()
const { projects, selectedCategory, sortOrder, filteredProjects, availableCategories } =
  storeToRefs(store)

const counts = computed(() => {
  const result: Record<string, number> = { all: projects.value.length }
  for (const p of projects.value) result[p.category] = (result[p.category] ?? 0) + 1
  return result
})

// the list comes newest first; the other orders are made from it
const sorted = computed(() => {
  const list = [...filteredProjects.value]
  if (sortOrder.value === 'oldest') return list.reverse()
  if (sortOrder.value === 'az')
    return list.sort((a, b) => tr(a, 'title').localeCompare(tr(b, 'title'), lang.value))
  return list
})

const rows = computed(() => projectRows(sorted.value))

// the small board over the list flips to the chosen platform and its count
const headline = computed(() => {
  const n = filteredProjects.value.length
  const platform =
    selectedCategory.value === 'all' ? t('projects.all') : CATEGORY_LABELS[selectedCategory.value]
  return [
    { text: platform, amber: true },
    { text: t(n === 1 ? 'projects.one' : 'projects.many', { n }) },
  ]
})
</script>

<template>
  <section aria-labelledby="projects-title">
    <h1 id="projects-title" class="projects__title">{{ t('projects.title') }}</h1>
    <p class="projects__intro">
      {{ t('projects.intro') }}
    </p>

    <div class="projects__board board-plate" aria-hidden="true">
      <SplitFlap :segments="headline" />
    </div>

    <div class="projects__controls">
      <ProjectFilter
        v-model="selectedCategory"
        :categories="availableCategories"
        :counts="counts"
      />
      <ProjectSort v-model="sortOrder" />
    </div>
    <p class="sr-only" aria-live="polite">
      {{ t('projects.listed', { n: filteredProjects.length }) }}
    </p>

    <DepartureBoard
      :key="selectedCategory"
      :rows="rows"
      :columns="[t('board.start'), t('board.project'), t('board.platform'), t('board.status')]"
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
  margin-top: var(--space-6);
}

/* platforms on the left, the order on the right; they stack when there is no room */
.projects__controls {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: var(--space-3) var(--space-6);
  margin-block: var(--space-5) var(--space-6);
}
</style>
