<script setup lang="ts">
import { RouterLink } from 'vue-router'
import ProjectCard from '@/components/projects/ProjectCard.vue'
import { useProjectsStore } from '@/stores/projects'

const store = useProjectsStore()
</script>

<template>
  <section class="hero">
    <p class="hero__greeting">Olá, eu sou</p>
    <h1 class="hero__name">Abner Bolandim</h1>
    <p class="hero__role">Desenvolvedor(a) — React, JavaScript, Python e, em breve, Backend.</p>
    <RouterLink to="/projetos" class="hero__cta">Ver projetos →</RouterLink>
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

.hero__greeting {
  color: var(--color-accent);
}

.hero__name {
  font-size: clamp(2.25rem, 6vw, 3.5rem);
  line-height: 1.1;
}

.hero__role {
  color: var(--color-muted);
  font-size: 1.125rem;
  margin-top: 12px;
  max-width: 600px;
}

.hero__cta {
  display: inline-block;
  margin-top: 24px;
  padding: 10px 20px;
  border: 1px solid var(--color-accent);
  border-radius: var(--radius);
}
</style>
