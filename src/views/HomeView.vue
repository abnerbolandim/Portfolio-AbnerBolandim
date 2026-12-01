<script setup lang="ts">
import { RouterLink } from 'vue-router'
import ProjectCard from '@/components/projects/ProjectCard.vue'
import { profile } from '@/data/profile'
import { useProjectsStore } from '@/stores/projects'

const store = useProjectsStore()
</script>

<template>
  <section class="hero">
    <h1 class="hero__name">{{ profile.name }}</h1>
    <p class="hero__role">{{ profile.role }}</p>
    <p class="hero__intro">{{ profile.intro }}</p>
    <div class="hero__actions">
      <RouterLink to="/projetos" class="hero__cta">Ver projetos</RouterLink>
      <RouterLink to="/sobre#contato" class="hero__cta hero__cta--quiet">Contato</RouterLink>
    </div>
  </section>

  <section>
    <h2 class="section-title">Projetos em destaque</h2>
    <div class="grid">
      <ProjectCard
        v-for="project in store.featuredProjects"
        :key="project.slug"
        :project="project"
      />
    </div>
  </section>
</template>

<style scoped>
.hero {
  padding-block: 48px 64px;
}

.hero__name {
  font-size: clamp(2.25rem, 6vw, 3.5rem);
  line-height: 1.1;
}

.hero__role {
  color: var(--color-accent);
  margin-top: 8px;
}

.hero__intro {
  color: var(--color-muted);
  font-size: 1.125rem;
  margin-top: 12px;
  max-width: 600px;
}

.hero__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 24px;
}

.hero__cta {
  display: inline-block;
  padding: 10px 20px;
  border: 1px solid var(--color-accent);
  border-radius: var(--radius);
}

.hero__cta--quiet {
  border-color: var(--color-border);
  color: var(--color-text);
}
</style>
