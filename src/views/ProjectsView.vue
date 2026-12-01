<script setup lang="ts">
import { storeToRefs } from 'pinia'
import ProjectCard from '@/components/projects/ProjectCard.vue'
import ProjectFilter from '@/components/projects/ProjectFilter.vue'
import { useProjectsStore } from '@/stores/projects'

const store = useProjectsStore()
const { selectedCategory, filteredProjects, availableCategories } = storeToRefs(store)
</script>

<template>
  <section>
    <h1 class="section-title">Projetos</h1>
    <ProjectFilter v-model="selectedCategory" :categories="availableCategories" />

    <div v-if="filteredProjects.length" class="grid">
      <ProjectCard v-for="project in filteredProjects" :key="project.slug" :project="project" />
    </div>
    <p v-else class="empty">Nenhum projeto nesta categoria ainda.</p>
  </section>
</template>

<style scoped>
.empty {
  color: var(--color-muted);
}
</style>
