<script setup lang="ts">
import { RouterLink } from 'vue-router'
import TechBadge from './TechBadge.vue'
import { CATEGORY_LABELS, STATUS_LABELS, type Project } from '@/types/project'

defineProps<{ project: Project }>()
</script>

<template>
  <article class="card">
    <header class="card__meta">
      <span class="card__category">{{ CATEGORY_LABELS[project.category] }}</span>
      <span class="card__status">{{ STATUS_LABELS[project.status] }}</span>
    </header>

    <h3 class="card__title">
      <RouterLink :to="{ name: 'project-detail', params: { slug: project.slug } }">
        {{ project.title }}
      </RouterLink>
    </h3>
    <p class="card__summary">{{ project.summary }}</p>

    <div class="card__techs">
      <TechBadge v-for="tech in project.technologies" :key="tech" :label="tech" />
    </div>

    <footer class="card__links">
      <a v-if="project.repositoryUrl" :href="project.repositoryUrl" target="_blank" rel="noopener">
        Código
      </a>
      <a v-if="project.demoUrl" :href="project.demoUrl" target="_blank" rel="noopener">Demo</a>
    </footer>
  </article>
</template>

<style scoped>
.card {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 20px;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
  transition: border-color 0.2s;
}

.card:hover {
  border-color: var(--color-accent);
}

.card__meta {
  display: flex;
  justify-content: space-between;
  font-size: 0.75rem;
  color: var(--color-muted);
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.card__category {
  color: var(--color-accent);
}

.card__title a {
  color: var(--color-text);
}

.card__summary {
  color: var(--color-muted);
  flex: 1;
}

.card__techs {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.card__links {
  display: flex;
  gap: 16px;
  font-size: 0.875rem;
}
</style>
