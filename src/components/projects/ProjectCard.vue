<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import TechBadge from './TechBadge.vue'
import {
  CATEGORY_LABELS,
  CATEGORY_LINES,
  CONTEXT_LABELS,
  STATUS_LABELS,
  type Project,
} from '@/types/project'

const props = defineProps<{ project: Project }>()

const years = computed(() => {
  const from = props.project.startedAt.slice(0, 4)
  const to = props.project.endedAt?.slice(0, 4)
  return to && to !== from ? `${from} — ${to}` : from
})
</script>

<template>
  <article
    class="card"
    :class="{
      'is-open': project.status === 'em-andamento',
      'is-light': project.context === 'estudo' && !project.featured,
    }"
    :style="{ '--c': CATEGORY_LINES[project.category] }"
  >
    <div class="card__main">
      <h3 class="card__title">
        <RouterLink :to="{ name: 'project-detail', params: { slug: project.slug } }">
          {{ project.title }}
        </RouterLink>
      </h3>
      <p class="card__summary">{{ project.summary }}</p>
      <div class="card__techs">
        <TechBadge v-for="tech in project.technologies" :key="tech" :label="tech" />
      </div>
    </div>

    <div class="card__side">
      <p class="label">
        {{ years }} · {{ CATEGORY_LABELS[project.category] }} ·
        {{ CONTEXT_LABELS[project.context] }}
      </p>
      <p v-if="project.status !== 'concluido'" class="card__status label">
        {{ STATUS_LABELS[project.status] }}
      </p>
      <p v-if="project.collaborators?.length" class="card__credit">
        Com
        <template v-for="(person, i) in project.collaborators" :key="person.name">
          <template v-if="i">, </template>
          <a v-if="person.url" :href="person.url" target="_blank" rel="noopener">{{
            person.name
          }}</a>
          <span v-else>{{ person.name }}</span>
        </template>
        <template v-if="project.contribution !== undefined">
          · minha parte: {{ project.contribution }}%</template
        >
      </p>
      <p class="card__links">
        <a v-if="project.repositoryUrl" :href="project.repositoryUrl" target="_blank" rel="noopener"
          >Código</a
        >
        <span v-else-if="project.privateRepo" class="card__private">Código privado</span>
        <a v-if="project.demoUrl" :href="project.demoUrl" target="_blank" rel="noopener">Demo</a>
      </p>
    </div>
  </article>
</template>

<style scoped>
.card {
  position: relative;
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(12rem, 16rem);
  gap: var(--space-4) var(--space-7);
  padding: var(--space-5) var(--space-6);
  background: var(--ash);
  transition: background-color var(--dur-fast) var(--ease-out);
}

/* the project's emission line, same colour as on the timeline */
.card::before {
  content: '';
  position: absolute;
  inset: 0 auto 0 0;
  width: 2px;
  background: var(--c);
}

.card.is-open::before {
  background: repeating-linear-gradient(to bottom, var(--c) 0 6px, transparent 6px 10px);
}

.card:hover {
  background: var(--ash-raised);
}

/* course work and small studies sit lighter than real products */
.card.is-light {
  background: transparent;
  padding-block: var(--space-4);
}

.card.is-light::before {
  inset-block: var(--space-4);
}

.card.is-light:hover {
  background: var(--ash);
}

.card.is-light .card__title {
  font-size: var(--text-lg);
}

.card__title {
  font-size: var(--text-xl);
}

.card__title a {
  text-decoration: none;
}

.card__title a:hover {
  text-decoration: underline;
  text-decoration-color: var(--c);
}

.card__summary {
  margin-top: var(--space-2);
  color: var(--bone-muted);
}

.card__techs {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
  margin-top: var(--space-4);
}

.card__side {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  font-size: var(--text-sm);
}

.card__status {
  color: var(--bone);
}

.card__credit {
  color: var(--bone-muted);
}

.card__links {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-4);
  margin-top: auto;
  padding-top: var(--space-2);
}

.card__private {
  color: var(--bone-faint);
}

@media (max-width: 720px) {
  .card {
    grid-template-columns: 1fr;
    padding: var(--space-5);
  }
}
</style>
