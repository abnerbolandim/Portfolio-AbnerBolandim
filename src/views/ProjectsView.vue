<script setup lang="ts">
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import ProjectCard from '@/components/projects/ProjectCard.vue'
import ProjectFilter from '@/components/projects/ProjectFilter.vue'
import { useProjectsStore } from '@/stores/projects'
import type { Project } from '@/types/project'

const store = useProjectsStore()
const { projects, selectedCategory, filteredProjects, availableCategories } = storeToRefs(store)

const counts = computed(() => {
  const result: Record<string, number> = { all: projects.value.length }
  for (const p of projects.value) result[p.category] = (result[p.category] ?? 0) + 1
  return result
})

// the list is already newest first, so groups come out in order
const byYear = computed(() => {
  const groups: { year: string; items: Project[] }[] = []
  for (const p of filteredProjects.value) {
    const year = p.startedAt.slice(0, 4)
    const last = groups[groups.length - 1]
    if (last?.year === year) last.items.push(p)
    else groups.push({ year, items: [p] })
  }
  return groups
})
</script>

<template>
  <section>
    <h1 class="projects__title">Projetos</h1>
    <p class="projects__intro">
      Do primeiro site feito na ETEC ao KodaPet. Os mais novos vêm primeiro.
    </p>

    <ProjectFilter
      v-model="selectedCategory"
      :categories="availableCategories"
      :counts="counts"
      class="projects__filter"
    />
    <p class="sr-only" aria-live="polite">{{ filteredProjects.length }} projetos na lista</p>

    <template v-if="filteredProjects.length">
      <section
        v-for="group in byYear"
        :key="group.year"
        class="projects__year"
        :aria-labelledby="`ano-${group.year}`"
      >
        <h2 :id="`ano-${group.year}`" class="projects__year-label">{{ group.year }}</h2>
        <div class="projects__list">
          <ProjectCard v-for="project in group.items" :key="project.slug" :project="project" />
        </div>
      </section>
    </template>
    <p v-else class="projects__empty">Nenhum projeto nesta categoria ainda.</p>
  </section>
</template>

<style scoped>
.projects__title {
  font-size: var(--text-display);
  font-weight: 700;
}

.projects__intro {
  margin-top: var(--space-4);
  color: var(--bone-muted);
  font-size: var(--text-lg);
}

.projects__filter {
  margin-block: var(--space-7) var(--space-6);
}

.projects__year {
  display: grid;
  grid-template-columns: 6rem minmax(0, 1fr);
  gap: var(--space-5);
  padding-block: var(--space-5);
  border-top: 1px solid var(--rule);
}

.projects__year-label {
  position: sticky;
  top: var(--space-5);
  align-self: start;
  font-size: var(--text-xl);
  font-weight: 500;
  color: var(--bone-muted);
  font-variant-numeric: tabular-nums;
}

.projects__list {
  display: grid;
  gap: var(--space-2);
}

.projects__empty {
  color: var(--bone-muted);
}

@media (max-width: 720px) {
  .projects__year {
    grid-template-columns: 1fr;
    gap: var(--space-3);
  }

  .projects__year-label {
    position: static;
  }
}
</style>
