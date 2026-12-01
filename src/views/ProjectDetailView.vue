<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import TechBadge from '@/components/projects/TechBadge.vue'
import { useProjectsStore } from '@/stores/projects'
import { CATEGORY_LABELS, STATUS_LABELS } from '@/types/project'

const props = defineProps<{ slug: string }>()
const store = useProjectsStore()
const project = computed(() => store.getBySlug(props.slug))
</script>

<template>
  <article v-if="project" class="detail">
    <RouterLink to="/projetos" class="detail__back">← Voltar aos projetos</RouterLink>

    <p class="detail__meta">
      {{ CATEGORY_LABELS[project.category] }} · {{ STATUS_LABELS[project.status] }}
    </p>
    <h1>{{ project.title }}</h1>

    <img v-if="project.image" :src="project.image" :alt="project.title" class="detail__image" />

    <p class="detail__description">{{ project.description }}</p>

    <div class="detail__techs">
      <TechBadge v-for="tech in project.technologies" :key="tech" :label="tech" />
    </div>

    <div class="detail__links">
      <a v-if="project.repositoryUrl" :href="project.repositoryUrl" target="_blank" rel="noopener">
        Ver código no GitHub
      </a>
      <a v-if="project.demoUrl" :href="project.demoUrl" target="_blank" rel="noopener">
        Ver demo
      </a>
    </div>
  </article>

  <section v-else>
    <h1 class="section-title">Projeto não encontrado</h1>
    <RouterLink to="/projetos">← Voltar aos projetos</RouterLink>
  </section>
</template>

<style scoped>
.detail {
  display: flex;
  flex-direction: column;
  gap: 16px;
  max-width: 760px;
}

.detail__back {
  font-size: 0.875rem;
}

.detail__meta {
  color: var(--color-accent);
  font-size: 0.875rem;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.detail__image {
  width: 100%;
  border-radius: var(--radius);
  border: 1px solid var(--color-border);
}

.detail__description {
  color: var(--color-muted);
  white-space: pre-line;
}

.detail__techs,
.detail__links {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 16px;
}
</style>
