<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink } from 'vue-router'
import SplitFlap from '@/components/board/SplitFlap.vue'
import DepartureBoard from '@/components/board/DepartureBoard.vue'
import { useProjectsStore } from '@/stores/projects'
import { CATEGORY_LABELS, CONTEXT_LABELS, STATUS_LABELS, type Project } from '@/types/project'
import { projectRows } from '@/utils/board'
import { formatMonth, formatRange } from '@/utils/date'

const props = defineProps<{ slug: string }>()
const store = useProjectsStore()
const project = computed(() => store.getBySlug(props.slug))

const paragraphs = computed(() => project.value?.description.split(/\n\s*\n/) ?? [])

// "KodaPet · App" → "KodaPet"
const groupName = computed(() => project.value?.title.split(' · ')[0])
const siblings = computed(() => {
  const current = project.value
  if (!current?.group) return []
  return projectRows(store.projects.filter((p) => p.group === current.group && p !== current))
})

// list is newest first
const index = computed(() => store.projects.findIndex((p) => p.slug === props.slug))
const newer = computed<Project | undefined>(() => store.projects[index.value - 1])
const older = computed<Project | undefined>(() => store.projects[index.value + 1])

const statusTone = computed(() => {
  const status = project.value?.status
  return { amber: status === 'em-andamento', dim: status === 'planejado' }
})
</script>

<template>
  <article v-if="project" :key="project.slug" class="detail">
    <RouterLink to="/projetos" class="detail__back">Todas as partidas</RouterLink>

    <!-- the gate screen: name on flaps, the departure facts in a strip below -->
    <header class="gate">
      <h1 class="gate__title">
        <SplitFlap :segments="[{ text: project.title }]" />
      </h1>
      <dl class="gate__strip">
        <div>
          <dt>Início</dt>
          <dd>{{ formatMonth(project.startedAt) }}</dd>
        </div>
        <div>
          <dt>Plataforma</dt>
          <dd>{{ CATEGORY_LABELS[project.category] }}</dd>
        </div>
        <div>
          <dt>Tipo</dt>
          <dd>{{ CONTEXT_LABELS[project.context] }}</dd>
        </div>
        <div>
          <dt>Status</dt>
          <dd class="gate__status">
            <SplitFlap :segments="[{ text: STATUS_LABELS[project.status], ...statusTone }]" />
          </dd>
        </div>
      </dl>
    </header>

    <p class="detail__summary">{{ project.summary }}</p>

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

      <aside class="info" aria-label="Ficha do projeto">
        <dl class="info__facts">
          <div>
            <dt>Período</dt>
            <dd>{{ formatRange(project.startedAt, project.endedAt) }}</dd>
          </div>
          <div v-if="project.collaborators?.length">
            <dt>Feito com</dt>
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
            <dt>Minha parte</dt>
            <dd>
              cerca de {{ project.contribution }}%
              <span class="info__share" :style="{ '--share': `${project.contribution}%` }" />
            </dd>
          </div>
          <div>
            <dt>Tecnologias</dt>
            <dd>
              <ul class="info__techs">
                <li v-for="tech in project.technologies" :key="tech">{{ tech }}</li>
              </ul>
            </dd>
          </div>
        </dl>

        <div class="info__links">
          <a
            v-if="project.demoUrl"
            :href="project.demoUrl"
            target="_blank"
            rel="noopener"
            class="sign sign--amber"
            >Ver no ar</a
          >
          <a
            v-if="project.repositoryUrl"
            :href="project.repositoryUrl"
            target="_blank"
            rel="noopener"
            class="sign"
            :class="{ 'sign--amber': !project.demoUrl }"
            >Ver código</a
          >
          <p v-else-if="project.privateRepo" class="info__private">
            O código fica num repositório privado.
          </p>
        </div>
      </aside>
    </div>

    <section v-if="siblings.length" class="detail__group" aria-labelledby="group-title">
      <h2 id="group-title" class="detail__heading">Também no {{ groupName }}</h2>
      <DepartureBoard
        :rows="siblings"
        :columns="['Início', 'Projeto', 'Plataforma', 'Status']"
        labelledby="group-title"
      />
    </section>

    <nav class="detail__pager" aria-label="Outros projetos">
      <RouterLink
        v-if="older"
        :to="{ name: 'project-detail', params: { slug: older.slug } }"
        class="pager"
      >
        <span class="pager__label">Mais antigo</span>
        <span class="pager__title">{{ older.title }}</span>
      </RouterLink>
      <RouterLink
        v-if="newer"
        :to="{ name: 'project-detail', params: { slug: newer.slug } }"
        class="pager pager--next"
      >
        <span class="pager__label">Mais novo</span>
        <span class="pager__title">{{ newer.title }}</span>
      </RouterLink>
    </nav>
  </article>

  <section v-else class="missing">
    <div class="gate">
      <h1 class="gate__title">
        <SplitFlap :segments="[{ text: 'Projeto não encontrado' }]" />
      </h1>
    </div>
    <p>Esse endereço não leva a nenhum projeto. Talvez o nome tenha mudado.</p>
    <RouterLink to="/projetos" class="sign sign--amber">Ver todos os projetos</RouterLink>
  </section>
</template>

<style scoped>
.detail__back {
  display: inline-flex;
  align-items: center;
  gap: 0.6em;
  min-height: 44px;
  color: var(--ink);
  font-family: var(--font-board);
  font-size: 1.0625rem;
  font-weight: 700;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  text-decoration: none;
}

/* a small arrow plate pointing back to the board */
.detail__back::before {
  content: '';
  width: 0.7em;
  height: 0.7em;
  background: var(--ink);
  clip-path: polygon(100% 0, 0 50%, 100% 100%);
}

.detail__back:hover {
  text-decoration: underline;
  text-decoration-color: var(--amber);
  text-decoration-thickness: 3px;
  text-underline-offset: 0.35em;
}

.gate {
  margin-top: var(--space-4);
  background: var(--board);
  border: 6px solid var(--steel);
  box-shadow:
    inset 0 0 0 2px #000,
    0 24px 48px -24px rgb(22 23 26 / 0.55);
}

.gate__title {
  --cell: clamp(18px, calc((min(100vw, var(--max-width)) - 2 * var(--gutter) - 56px) / 22), 52px);
  padding: clamp(12px, 2vw, 24px);
}

.gate__strip {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  margin: 0;
  border-top: 2px solid #000;
  font-family: var(--font-board);
  text-transform: uppercase;
}

.gate__strip div {
  padding: var(--space-3) clamp(12px, 2vw, 24px);
}

.gate__strip div + div {
  border-left: 2px solid #000;
}

.gate__strip dt {
  color: var(--letter-dim);
  font-size: 0.8125rem;
  font-weight: 700;
  letter-spacing: 0.2em;
}

.gate__strip dd {
  margin: var(--space-1) 0 0;
  color: var(--letter);
  font-size: clamp(1.125rem, 1.8vw, 1.5rem);
  font-weight: 700;
  letter-spacing: 0.04em;
}

.gate__status {
  --cell: clamp(0.9rem, 1.4vw, 1.2rem);
}

.detail__summary {
  max-width: 44ch;
  margin-top: var(--space-6);
  color: var(--ink);
  font-size: clamp(1.25rem, 2vw, 1.625rem);
  font-weight: 500;
  line-height: 1.3;
}

.detail__body {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(16rem, 22rem);
  gap: var(--space-7);
  margin-top: var(--space-7);
  align-items: start;
}

.detail__plate {
  display: grid;
  gap: var(--space-4);
  color: var(--ink);
  font-size: 1.125rem;
  line-height: 1.6;
}

.detail__image {
  width: 100%;
  height: auto;
  border: 6px solid var(--steel);
}

/* the info panel: a small black board with ruled rows */
.info {
  background: var(--board);
  color: var(--letter);
}

.info__facts {
  margin: 0;
}

.info__facts div {
  padding: var(--space-3) var(--space-4);
  border-bottom: 2px solid #000;
}

.info__facts dt {
  color: var(--letter-dim);
  font-family: var(--font-board);
  font-size: 0.8125rem;
  font-weight: 700;
  letter-spacing: 0.2em;
  text-transform: uppercase;
}

.info__facts dd {
  margin: var(--space-1) 0 0;
  font-family: var(--font-board);
  font-size: 1.25rem;
  font-weight: 700;
  letter-spacing: 0.03em;
}

.info__facts a {
  color: var(--amber);
  text-decoration-color: var(--amber);
  text-underline-offset: 0.25em;
}

.info__facts a:focus-visible {
  outline: 2px solid var(--amber);
  outline-offset: 2px;
}

/* share of the work as a row of lamps, lit up to the share */
.info__share {
  display: block;
  height: 8px;
  margin-top: var(--space-2);
  background:
    repeating-linear-gradient(
      to right,
      transparent 0 calc(10% - 3px),
      var(--board) calc(10% - 3px) 10%
    ),
    linear-gradient(to right, var(--amber) var(--share), #34363a var(--share));
}

.info__techs {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-1);
  margin-top: var(--space-1);
  padding: 0;
  list-style: none;
}

.info__techs li {
  padding: 2px var(--space-2);
  background: var(--flap);
  font-size: 1rem;
  letter-spacing: 0.06em;
}

.info__links {
  display: grid;
  gap: var(--space-2);
  padding: var(--space-4);
}

.info__private {
  color: var(--letter-dim);
  font-size: 0.9375rem;
}

.sign {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 52px;
  padding: var(--space-2) var(--space-6);
  background: var(--board);
  color: var(--letter);
  font-family: var(--font-board);
  font-size: 1.125rem;
  font-weight: 700;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  text-decoration: none;
  transition: background-color var(--dur-fast) var(--ease-out);
}

.info .sign {
  outline: 2px solid var(--steel);
  outline-offset: -2px;
}

.sign:hover {
  background: var(--steel-dark);
}

.sign--amber,
.info .sign--amber {
  background: var(--amber);
  color: var(--ink);
  outline: 0;
}

.sign--amber:hover {
  background: #ffb940;
}

.sign:focus-visible,
.info .sign:focus-visible {
  outline: 3px solid var(--letter);
  outline-offset: 2px;
}

.detail__group {
  margin-top: var(--space-9);
}

.detail__heading {
  margin-bottom: var(--space-4);
  color: var(--ink);
  font-family: var(--font-board);
  font-size: clamp(2rem, 4vw, 3.25rem);
  font-weight: 800;
  line-height: 0.9;
}

.detail__pager {
  display: flex;
  justify-content: space-between;
  gap: var(--space-3);
  margin-top: var(--space-9);
}

.pager {
  display: grid;
  gap: var(--space-1);
  max-width: 48%;
  padding: var(--space-4) var(--space-5);
  background: var(--board);
  color: var(--letter);
  font-family: var(--font-board);
  text-transform: uppercase;
  text-decoration: none;
  transition: background-color var(--dur-fast) var(--ease-out);
}

.pager:hover {
  background: var(--steel-dark);
}

.pager:focus-visible {
  outline: 3px solid var(--ink);
  outline-offset: 3px;
}

.pager__label {
  color: var(--amber);
  font-size: 0.875rem;
  font-weight: 700;
  letter-spacing: 0.2em;
}

.pager__title {
  font-size: clamp(1.125rem, 1.8vw, 1.5rem);
  font-weight: 700;
  letter-spacing: 0.03em;
}

.pager--next {
  margin-left: auto;
  text-align: right;
}

.missing {
  display: grid;
  gap: var(--space-5);
  justify-items: start;
  color: var(--ink);
  font-size: 1.125rem;
}

.missing .gate {
  margin-top: 0;
}

@media (max-width: 860px) {
  .detail__body {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 600px) {
  .gate__title {
    --cell: calc((100vw - 2 * var(--gutter) - 36px) / 11);
  }

  .gate__strip {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .gate__strip div:nth-child(3) {
    border-left: 0;
  }

  .gate__strip div:nth-child(n + 3) {
    border-top: 2px solid #000;
  }

  .detail__pager {
    flex-direction: column;
  }

  .pager {
    max-width: none;
  }
}
</style>
