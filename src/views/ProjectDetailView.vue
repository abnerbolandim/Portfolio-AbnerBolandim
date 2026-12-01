<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import TechBadge from '@/components/projects/TechBadge.vue'
import { useProjectsStore } from '@/stores/projects'
import {
  CATEGORY_LABELS,
  CATEGORY_LINES,
  CONTEXT_LABELS,
  STATUS_LABELS,
  type Project,
} from '@/types/project'
import { formatRange } from '@/utils/date'
import { FIRST_YEAR, placeProjects } from '@/utils/rail'

const props = defineProps<{ slug: string }>()
const store = useProjectsStore()
const project = computed(() => store.getBySlug(props.slug))

const paragraphs = computed(() => project.value?.description.split(/\n\s*\n/) ?? [])

// "KodaPet · App" → "KodaPet"
const groupName = computed(() => project.value?.title.split(' · ')[0])
const siblings = computed(() => {
  const current = project.value
  if (!current?.group) return []
  return store.projects.filter((p) => p.group === current.group && p !== current)
})

// list is newest first
const index = computed(() => store.projects.findIndex((p) => p.slug === props.slug))
const newer = computed<Project | undefined>(() => store.projects[index.value - 1])
const older = computed<Project | undefined>(() => store.projects[index.value + 1])

const lines = computed(() => placeProjects(store.projects))
</script>

<template>
  <article
    v-if="project"
    :key="project.slug"
    class="detail"
    :style="{ '--c': CATEGORY_LINES[project.category] }"
  >
    <RouterLink to="/projetos" class="detail__back">← Todos os projetos</RouterLink>

    <header class="detail__head">
      <h1 class="detail__title">{{ project.title }}</h1>
      <p class="detail__summary">{{ project.summary }}</p>
    </header>

    <!-- where this one sits on the 2020 → today rail -->
    <div class="mini" aria-hidden="true">
      <div class="mini__lines">
        <span
          v-for="line in lines"
          :key="line.project.slug"
          class="mini__line"
          :class="{
            'is-this': line.project === project,
            'is-open': line.project.status === 'em-andamento',
          }"
          :style="{
            left: `${line.x}%`,
            height: `${line.height}%`,
            '--c': CATEGORY_LINES[line.project.category],
          }"
        />
      </div>
      <div class="mini__axis label">
        <span>{{ FIRST_YEAR }}</span>
        <span>hoje</span>
      </div>
    </div>

    <div class="detail__body">
      <div class="detail__plate">
        <img
          v-if="project.image"
          :src="project.image"
          :alt="`Tela do projeto ${project.title}`"
          class="detail__image"
        />
        <p v-for="(text, i) in paragraphs" :key="i">{{ text }}</p>
      </div>

      <aside class="detail__aside">
        <dl class="detail__facts">
          <div>
            <dt class="label">Período</dt>
            <dd>{{ formatRange(project.startedAt, project.endedAt) }}</dd>
          </div>
          <div>
            <dt class="label">Tipo</dt>
            <dd>{{ CONTEXT_LABELS[project.context] }} · {{ CATEGORY_LABELS[project.category] }}</dd>
          </div>
          <div>
            <dt class="label">Status</dt>
            <dd>{{ STATUS_LABELS[project.status] }}</dd>
          </div>
          <div v-if="project.collaborators?.length">
            <dt class="label">Feito com</dt>
            <dd>
              <template v-for="(person, i) in project.collaborators" :key="person.name">
                <template v-if="i">, </template>
                <a v-if="person.url" :href="person.url" target="_blank" rel="noopener">{{
                  person.name
                }}</a>
                <span v-else>{{ person.name }}</span>
              </template>
            </dd>
          </div>
          <div v-if="project.contribution !== undefined">
            <dt class="label">Minha parte</dt>
            <dd>
              cerca de {{ project.contribution }}%
              <span class="detail__share" :style="{ '--share': `${project.contribution}%` }" />
            </dd>
          </div>
          <div>
            <dt class="label">Tecnologias</dt>
            <dd class="detail__techs">
              <TechBadge v-for="tech in project.technologies" :key="tech" :label="tech" />
            </dd>
          </div>
        </dl>

        <div class="detail__links">
          <a
            v-if="project.demoUrl"
            :href="project.demoUrl"
            target="_blank"
            rel="noopener"
            class="button button--primary"
            >Ver no ar</a
          >
          <a
            v-if="project.repositoryUrl"
            :href="project.repositoryUrl"
            target="_blank"
            rel="noopener"
            class="button"
            :class="{ 'button--primary': !project.demoUrl }"
            >Ver código</a
          >
          <p v-else-if="project.privateRepo" class="detail__private">
            O código fica num repositório privado.
          </p>
        </div>
      </aside>
    </div>

    <section v-if="siblings.length" class="detail__group" aria-labelledby="group-title">
      <h2 id="group-title" class="detail__group-title">Também no {{ groupName }}</h2>
      <ul>
        <li v-for="p in siblings" :key="p.slug" :style="{ '--c': CATEGORY_LINES[p.category] }">
          <RouterLink :to="{ name: 'project-detail', params: { slug: p.slug } }">{{
            p.title
          }}</RouterLink>
          <span>{{ p.summary }}</span>
        </li>
      </ul>
    </section>

    <nav class="detail__pager" aria-label="Outros projetos">
      <RouterLink
        v-if="older"
        :to="{ name: 'project-detail', params: { slug: older.slug } }"
        class="detail__pager-link"
      >
        <span class="label">← Mais antigo</span>
        {{ older.title }}
      </RouterLink>
      <RouterLink
        v-if="newer"
        :to="{ name: 'project-detail', params: { slug: newer.slug } }"
        class="detail__pager-link detail__pager-link--next"
      >
        <span class="label">Mais novo →</span>
        {{ newer.title }}
      </RouterLink>
    </nav>
  </article>

  <section v-else class="missing">
    <h1 class="detail__title">Projeto não encontrado</h1>
    <p>Esse endereço não leva a nenhum projeto. Talvez o nome tenha mudado.</p>
    <RouterLink to="/projetos" class="button">Ver todos os projetos</RouterLink>
  </section>
</template>

<style scoped>
.detail__back {
  font-family: var(--font-display);
  font-size: var(--text-sm);
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--bone-muted);
  text-decoration: none;
}

.detail__back:hover {
  color: var(--bone);
}

.detail__head {
  margin-top: var(--space-6);
}

.detail__title {
  font-size: clamp(2.5rem, 7vw, 4.5rem);
  font-weight: 700;
  max-width: 16ch;
}

.detail__summary {
  margin-top: var(--space-4);
  font-size: var(--text-lg);
  color: var(--bone-muted);
}

.mini {
  margin-top: var(--space-7);
}

.mini__lines {
  position: relative;
  height: 40px;
  border-bottom: 1px solid var(--bone-faint);
}

.mini__line {
  position: absolute;
  bottom: 0;
  width: 1px;
  background: var(--bone-faint);
  opacity: 0.6;
}

.mini__line.is-this {
  width: 2px;
  margin-left: -0.5px;
  background: var(--c);
  opacity: 1;
}

.mini__line.is-this.is-open {
  background: repeating-linear-gradient(to top, var(--c) 0 4px, transparent 4px 7px);
}

.mini__axis {
  display: flex;
  justify-content: space-between;
  margin-top: var(--space-2);
}

.detail__body {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(15rem, 20rem);
  gap: var(--space-7);
  margin-top: var(--space-7);
  align-items: start;
}

.detail__plate {
  position: relative;
  display: grid;
  gap: var(--space-4);
  padding: var(--space-6) var(--space-7);
  background: var(--ash);
}

.detail__plate::before {
  content: '';
  position: absolute;
  inset: 0 auto 0 0;
  width: 2px;
  background: var(--c);
}

.detail__image {
  width: 100%;
  height: auto;
  border: 1px solid var(--rule);
}

.detail__facts {
  display: grid;
  gap: var(--space-4);
  margin: 0;
}

.detail__facts div {
  padding-top: var(--space-3);
  border-top: 1px solid var(--rule);
}

.detail__facts dd {
  margin: var(--space-1) 0 0;
}

.detail__share {
  display: block;
  height: 2px;
  margin-top: var(--space-2);
  background: linear-gradient(to right, var(--c) var(--share), var(--rule) var(--share));
}

.detail__techs {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
}

.detail__links {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-3);
  margin-top: var(--space-6);
}

.detail__private {
  color: var(--bone-faint);
  font-size: var(--text-sm);
}

.detail__group {
  margin-top: var(--space-9);
}

.detail__group-title {
  font-size: var(--text-xl);
}

.detail__group ul {
  display: grid;
  gap: var(--space-2);
  margin-top: var(--space-4);
  padding: 0;
  list-style: none;
}

.detail__group li {
  display: grid;
  gap: var(--space-1);
  padding: var(--space-2) 0 var(--space-2) var(--space-4);
  border-left: 2px solid var(--c);
}

.detail__group li span {
  color: var(--bone-muted);
  font-size: var(--text-sm);
}

.detail__pager {
  display: flex;
  justify-content: space-between;
  gap: var(--space-5);
  margin-top: var(--space-9);
  padding-top: var(--space-5);
  border-top: 1px solid var(--rule);
}

.detail__pager-link {
  display: grid;
  gap: var(--space-1);
  max-width: 45%;
  font-family: var(--font-display);
  font-size: var(--text-lg);
  font-weight: 600;
  text-transform: uppercase;
  text-decoration: none;
}

.detail__pager-link:hover {
  text-decoration: underline;
  text-decoration-color: var(--em-sodium);
}

.detail__pager-link--next {
  margin-left: auto;
  text-align: right;
}

.missing {
  display: grid;
  gap: var(--space-5);
  justify-items: start;
}

@media (max-width: 860px) {
  .detail__body {
    grid-template-columns: 1fr;
  }

  .detail__plate {
    padding: var(--space-5);
  }
}
</style>
