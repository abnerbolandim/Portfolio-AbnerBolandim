<script setup lang="ts">
import { ref } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import SplitFlap from '@/components/board/SplitFlap.vue'
import AlternativeFlights from '@/components/projects/AlternativeFlights.vue'
import LandingGame from '@/components/projects/LandingGame.vue'
import SeatbeltSign from '@/components/projects/SeatbeltSign.vue'
import { t } from '@/i18n'

const route = useRoute()
// the seatbelt sign shakes the board now and then
const bumpy = ref(false)
</script>

<template>
  <section class="missing" aria-labelledby="missing-title">
    <div class="missing__board" :class="{ 'is-bumpy': bumpy }">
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
        <SeatbeltSign v-model:bumpy="bumpy" />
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
  grid-template-columns: minmax(0, 2fr) minmax(0, 1fr) auto;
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

/* turbulence: a first rough patch, a bigger jolt, then the board settles */
.missing__board.is-bumpy {
  animation: bump 2600ms ease-in-out;
}

@keyframes bump {
  4% {
    transform: translate(-3px, 2px) rotate(-0.35deg);
  }
  9% {
    transform: translate(4px, -2px) rotate(0.3deg);
  }
  14% {
    transform: translate(-4px, 1px) rotate(-0.3deg);
  }
  19% {
    transform: translate(3px, -2px) rotate(0.25deg);
  }
  25% {
    transform: translate(-2px, 1px) rotate(-0.15deg);
  }
  31% {
    transform: translate(2px, 0px) rotate(0.1deg);
  }
  38% {
    transform: translate(-5px, 3px) rotate(-0.45deg);
  }
  43% {
    transform: translate(5px, -3px) rotate(0.4deg);
  }
  48% {
    transform: translate(-4px, 2px) rotate(-0.35deg);
  }
  54% {
    transform: translate(4px, -1px) rotate(0.25deg);
  }
  61% {
    transform: translate(-3px, 1px) rotate(-0.2deg);
  }
  69% {
    transform: translate(2px, -1px) rotate(0.12deg);
  }
  78% {
    transform: translate(-1px, 1px) rotate(-0.06deg);
  }
  88% {
    transform: translate(1px, 0px) rotate(0.03deg);
  }
}

@media (prefers-reduced-motion: reduce) {
  .missing__board.is-bumpy {
    animation: none;
  }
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
