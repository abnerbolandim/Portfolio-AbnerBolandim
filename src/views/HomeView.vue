<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import ProjectCard from '@/components/projects/ProjectCard.vue'
import TimelineRail from '@/components/home/TimelineRail.vue'
import { profile } from '@/data/profile'
import { useProjectsStore } from '@/stores/projects'

const store = useProjectsStore()

const projectYears = computed(() => {
  const years = store.projects.map((p) => p.startedAt.slice(0, 4)).sort()
  return `${years[0]} — ${years[years.length - 1]}`
})
</script>

<template>
  <section class="hero">
    <div class="hero__plate">
      <h1 class="hero__title">
        <span class="sr-only">{{ profile.name }}, </span>Full Stack Júnior
      </h1>
      <p class="hero__intro">{{ profile.intro }}</p>
      <div class="hero__actions">
        <RouterLink to="/projetos" class="button button--primary">Ver projetos</RouterLink>
        <RouterLink to="/sobre#contato" class="button">Contato</RouterLink>
      </div>
    </div>

    <dl class="hero__facts">
      <div>
        <dt class="label">Programando desde</dt>
        <dd>2020</dd>
      </div>
      <div>
        <dt class="label">Na indústria, em Portugal</dt>
        <dd>Qualidade, logística e solda</dd>
      </div>
      <div>
        <dt class="label">Projetos</dt>
        <dd>
          {{ store.projects.length }}
          <span class="hero__facts-note">{{ projectYears }}</span>
        </dd>
      </div>
    </dl>
  </section>

  <TimelineRail :projects="store.projects" class="home__rail" />

  <section class="featured">
    <h2 class="section-title">Projetos em destaque</h2>
    <div class="featured__list">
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
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(14rem, 18rem);
  gap: var(--space-7) var(--space-8);
  align-items: start;
}

.hero__plate {
  position: relative;
  display: flex;
  flex-direction: column;
  padding: var(--space-7) var(--space-7) var(--space-6);
  background: var(--ash);
  border-top: 1px solid var(--em-sodium);
}

/* doubled sodium edge: this is the current stage */
.hero__plate::before {
  content: '';
  position: absolute;
  inset: 3px 0 auto;
  height: 1px;
  background: var(--em-sodium);
}

.hero__title {
  font-size: var(--text-display);
  font-weight: 700;
  line-height: 0.9;
  letter-spacing: -0.01em;
  max-width: 11ch;
}

.hero__intro {
  margin-top: var(--space-5);
  font-size: var(--text-lg);
  line-height: 1.5;
  color: var(--bone-muted);
  max-width: 40ch;
}

.hero__actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-3);
  margin-top: var(--space-7);
}

.button {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  padding: var(--space-2) var(--space-5);
  border: 1px solid var(--rule);
  border-left: 2px solid var(--bone-faint);
  font-family: var(--font-display);
  font-size: var(--text-sm);
  font-weight: 600;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  text-decoration: none;
  transition: border-color var(--dur-fast) var(--ease-out);
}

.button:hover {
  border-color: var(--bone-muted);
}

.button--primary,
.button--primary:hover {
  border-left-color: var(--em-sodium);
}

.button:focus-visible {
  outline: none;
  border-style: dashed;
  border-color: var(--em-sodium);
}

.hero__facts {
  display: grid;
  gap: var(--space-5);
  margin: 0;
}

.hero__facts div {
  padding-top: var(--space-3);
  border-top: 1px solid var(--rule);
}

.hero__facts dd {
  margin: var(--space-1) 0 0;
  font-family: var(--font-display);
  font-size: var(--text-xl);
  font-weight: 600;
  line-height: 1.15;
}

.hero__facts-note {
  font-size: var(--text-sm);
  font-weight: 500;
  letter-spacing: var(--tracking-label);
  color: var(--bone-muted);
  margin-left: var(--space-2);
}

.home__rail {
  margin-top: var(--space-8);
}

.featured {
  margin-top: var(--space-9);
}

.featured__list {
  display: grid;
  gap: var(--space-3);
}

@media (max-width: 860px) {
  .hero {
    grid-template-columns: 1fr;
  }

  .hero__plate {
    padding: var(--space-6) var(--space-5) var(--space-5);
  }

  .hero__facts {
    grid-template-columns: repeat(auto-fit, minmax(10rem, 1fr));
  }
}
</style>
