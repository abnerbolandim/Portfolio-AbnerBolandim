<script lang="ts">
// the name spins in once per visit, not on every return to the home page
let introPlayed = false
</script>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import SplitFlap from '@/components/board/SplitFlap.vue'
import DepartureBoard, { type DepartureRow } from '@/components/board/DepartureBoard.vue'
import { career } from '@/data/career'
import { profile } from '@/data/profile'
import { useProjectsStore } from '@/stores/projects'
import { careerRows, projectRows } from '@/utils/board'

const store = useProjectsStore()
const playIntro = !introPlayed
introPlayed = true

// the top row is the open seat: the next destination is the reader's team
const NEXT_STATUS = ['Embarque', 'Fale comigo']
const nextStatus = ref(0)
let swap: ReturnType<typeof setInterval> | undefined

onMounted(() => {
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
  swap = setInterval(() => (nextStatus.value = (nextStatus.value + 1) % NEXT_STATUS.length), 7000)
})
onBeforeUnmount(() => clearInterval(swap))

const departures = computed<DepartureRow[]>(() => [
  {
    id: 'next',
    time: 'Agora',
    destination: 'Próximo destino: a sua equipe',
    detail: 'Vaga de dev ou projeto freelance',
    place: 'A definir',
    status: NEXT_STATUS[nextStatus.value]!,
    tone: 'now',
    to: '/sobre#contato',
  },
  ...careerRows(career),
])
const featured = computed(() => projectRows(store.featuredProjects))
</script>

<template>
  <section class="hero" aria-labelledby="hero-title">
    <div class="hero__board">
      <h1 id="hero-title" class="hero__name">
        <SplitFlap :segments="[{ text: 'Abner' }, { text: 'Bolandim' }]" :animate="playIntro" />
      </h1>
      <p class="hero__role">
        <SplitFlap :segments="[{ text: 'Full Stack Júnior', amber: true }]" :animate="playIntro" />
      </p>
    </div>

    <div class="hero__lede">
      <p>{{ profile.headline }} Antes, fui soldador na mesma fábrica.</p>
      <div class="hero__actions">
        <RouterLink to="/projetos" class="sign sign--amber">Ver projetos</RouterLink>
        <RouterLink to="/sobre#contato" class="sign">Contato</RouterLink>
      </div>
    </div>
  </section>

  <section class="block" aria-labelledby="departures-title">
    <h2 id="departures-title" class="block__title">Partidas</h2>
    <DepartureBoard
      :rows="departures"
      :columns="['Partida', 'Destino', 'Local', 'Status']"
      labelledby="departures-title"
    />
  </section>

  <section class="block" aria-labelledby="featured-title">
    <div class="block__head">
      <h2 id="featured-title" class="block__title">Projetos em destaque</h2>
      <RouterLink to="/projetos" class="block__more"
        >Todos os {{ store.projects.length }}</RouterLink
      >
    </div>
    <DepartureBoard
      :rows="featured"
      :columns="['Início', 'Projeto', 'Plataforma', 'Status']"
      labelledby="featured-title"
    />
  </section>
</template>

<style scoped>
/* the main board: steel frame, black field, the name on flaps */
.hero__board {
  --name-cell: clamp(
    17px,
    calc((min(100vw, var(--max-width)) - 2 * var(--gutter) - 56px) / 15.2),
    80px
  );
  padding: clamp(12px, 2vw, 24px);
  background: var(--board);
  border: 6px solid var(--steel);
  box-shadow:
    inset 0 0 0 2px #000,
    0 24px 48px -24px rgb(22 23 26 / 0.55);
}

.hero__name {
  --cell: var(--name-cell);
  display: block;
}

.hero__role {
  --cell: calc(var(--name-cell) * 0.6);
  max-width: none;
  margin-top: calc(var(--name-cell) * 0.28);
}

.hero__lede {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-5) var(--space-7);
  margin-top: var(--space-6);
}

.hero__lede p {
  max-width: 36ch;
  color: var(--ink);
  font-size: clamp(1.25rem, 2vw, 1.625rem);
  font-weight: 500;
  line-height: 1.3;
}

.hero__actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-3);
}

/* actions are signs: black plates, the primary one lit amber */
.sign {
  display: inline-flex;
  align-items: center;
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
  transition:
    background-color var(--dur-fast) var(--ease-out),
    color var(--dur-fast) var(--ease-out);
}

.sign:hover {
  background: var(--steel-dark);
}

.sign--amber {
  background: var(--amber);
  color: var(--ink);
}

.sign--amber:hover {
  background: #ffb940;
}

.sign:focus-visible {
  outline: 3px solid var(--ink);
  outline-offset: 3px;
}

.block {
  margin-top: var(--space-9);
}

/* phones: the name takes two rows so the flaps stay big */
@media (max-width: 600px) {
  .hero__board {
    --name-cell: calc((100vw - 2 * var(--gutter) - 36px) / 8.6);
  }

  .hero__role {
    --cell: calc(var(--name-cell) * 0.5);
  }

  .block {
    margin-top: var(--space-8);
  }
}

.block__head {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: var(--space-3);
}

.block__title {
  margin-bottom: var(--space-4);
  color: var(--ink);
  font-family: var(--font-board);
  font-size: clamp(2.5rem, 5vw, 4.5rem);
  font-weight: 800;
  line-height: 0.9;
  letter-spacing: 0.01em;
}

.block__more {
  color: var(--ink);
  font-family: var(--font-board);
  font-size: 1.125rem;
  font-weight: 700;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  text-decoration-color: var(--amber);
  text-decoration-thickness: 3px;
  text-underline-offset: 0.35em;
}

.block__more:focus-visible {
  outline: 3px solid var(--ink);
  outline-offset: 3px;
}
</style>
