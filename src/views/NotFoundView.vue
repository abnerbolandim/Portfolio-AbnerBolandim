<script setup lang="ts">
import { RouterLink, useRoute } from 'vue-router'
import SplitFlap from '@/components/board/SplitFlap.vue'
import AlternativeFlights from '@/components/projects/AlternativeFlights.vue'
import LandingGame from '@/components/projects/LandingGame.vue'
import { t } from '@/i18n'

const route = useRoute()
</script>

<template>
  <section class="missing" aria-labelledby="missing-title">
    <div class="missing__board">
      <h1 id="missing-title" class="missing__title">
        <SplitFlap :segments="[{ text: t('missing.title'), red: true }]" />
        <span class="sr-only">{{ t('missing.sr') }}</span>
      </h1>
      <dl class="missing__strip">
        <div>
          <dt>{{ t('board.destination') }}</dt>
          <dd>{{ route.path }}</dd>
        </div>
        <div>
          <dt>{{ t('board.status') }}</dt>
          <dd class="missing__status">{{ t('missing.status') }}</dd>
        </div>
      </dl>
    </div>

    <p class="missing__text">
      {{ t('missing.text') }}
    </p>
    <div class="missing__actions">
      <RouterLink to="/" class="sign sign--amber">{{ t('missing.home') }}</RouterLink>
      <RouterLink to="/projetos" class="sign">{{ t('home.seeProjects') }}</RouterLink>
    </div>

    <AlternativeFlights :typed="route.path" />

    <LandingGame />
  </section>
</template>

<style scoped>
.missing__board {
  background: var(--board);
  border: 6px solid var(--steel);
  box-shadow:
    inset 0 0 0 2px var(--hinge),
    0 24px 48px -24px rgb(22 23 26 / 0.55);
}

.missing__title {
  --cell: clamp(20px, calc((min(100vw, var(--max-width)) - 2 * var(--gutter) - 56px) / 18), 64px);
  padding: clamp(12px, 2vw, 24px);
}

.missing__strip {
  display: grid;
  grid-template-columns: minmax(0, 2fr) minmax(0, 1fr);
  margin: 0;
  border-top: 2px solid var(--hinge);
  font-family: var(--font-board);
  text-transform: uppercase;
}

.missing__strip div {
  padding: var(--space-3) clamp(12px, 2vw, 24px);
}

.missing__strip div + div {
  border-left: 2px solid var(--hinge);
}

.missing__strip dt {
  color: var(--letter-dim);
  font-size: 0.8125rem;
  font-weight: 700;
  letter-spacing: 0.2em;
}

.missing__strip dd {
  margin: var(--space-1) 0 0;
  overflow-wrap: anywhere;
  color: var(--letter);
  font-size: clamp(1.125rem, 1.8vw, 1.5rem);
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: none;
}

.missing__strip .missing__status {
  color: var(--signal-red);
  text-transform: uppercase;
}

.missing__text {
  max-width: 40ch;
  margin-top: var(--space-6);
  color: var(--ink);
  font-size: clamp(1.25rem, 2vw, 1.625rem);
  font-weight: 500;
  line-height: 1.3;
}

.missing__actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-3);
  margin-top: var(--space-6);
}

@media (max-width: 600px) {
  .missing__title {
    --cell: calc((100vw - 2 * var(--gutter) - 36px) / 10);
  }

  .missing__strip {
    grid-template-columns: 1fr;
  }

  .missing__strip div + div {
    border-left: 0;
    border-top: 2px solid var(--hinge);
  }
}
</style>
