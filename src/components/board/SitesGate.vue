<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import SplitFlap from '@/components/board/SplitFlap.vue'
import sprite from '@/assets/sites/ramos.webp'
import { t } from '@/i18n'

const trades = ['Barbearia', 'Lanchonete', 'Oficina', 'Confeitaria', 'Salão']
const EVERY = 2600

const root = ref<HTMLElement>()
const current = ref(0)
let observer: IntersectionObserver | undefined
let timer: ReturnType<typeof setInterval> | undefined

const word = computed(() => [{ text: trades[current.value]!, amber: true }])
const drawing = computed(() => ({
  backgroundImage: `url(${sprite})`,
  backgroundPositionX: `${(current.value / (trades.length - 1)) * 100}%`,
}))

function stop() {
  clearInterval(timer)
  timer = undefined
}

function next() {
  current.value = (current.value + 1) % trades.length
}

onMounted(() => {
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
  if (!root.value || typeof IntersectionObserver === 'undefined') return
  observer = new IntersectionObserver(
    ([entry]) => {
      if (!entry?.isIntersecting) return stop()
      timer ??= setInterval(() => {
        next()
        if (current.value !== 0) return
        stop()
        observer?.disconnect()
      }, EVERY)
    },
    { threshold: 0.4 },
  )
  observer.observe(root.value)
})

onBeforeUnmount(() => {
  stop()
  observer?.disconnect()
})
</script>

<template>
  <div ref="root" class="gate">
    <div class="gate__text">
      <p class="gate__line" lang="pt-BR" aria-hidden="true">Site para</p>
      <p class="gate__trade" lang="pt-BR" aria-hidden="true"><SplitFlap :segments="word" /></p>
      <p class="gate__body">{{ t('sites.body') }}</p>
      <div class="gate__actions">
        <a class="sign sign--amber" href="/sites">{{ t('sites.see') }}</a>
        <a class="gate__make" href="/sites#montar">{{ t('sites.make') }}</a>
      </div>
    </div>
    <div class="gate__drawing" :style="drawing" aria-hidden="true"></div>
  </div>
</template>

<style scoped>
.gate {
  display: grid;
  grid-template-columns: 1fr minmax(0, 20rem);
  align-items: center;
  gap: var(--space-6) var(--space-7);
  padding: clamp(1.25rem, 4vw, 3rem);
  background: #101112;
  border: 6px solid var(--steel);
  color: #f2f0ea;
}

.gate__line {
  font-family: var(--font-board);
  font-size: clamp(2rem, 4.4vw, 3.5rem);
  font-weight: 800;
  line-height: 1;
  text-transform: uppercase;
}

.gate__trade {
  --cell: clamp(1.45rem, 3.6vw, 3rem);
  min-height: calc(var(--cell) * 1.42);
  margin-block: var(--space-3) var(--space-5);
}

.gate__body {
  max-width: 34rem;
  font-size: 1.125rem;
  line-height: 1.5;
}

.gate__actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-3) var(--space-5);
  margin-top: var(--space-5);
}

.gate__make {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  color: inherit;
  font-weight: 600;
  text-decoration-color: #f5a623;
  text-decoration-thickness: 2px;
  text-underline-offset: 0.35em;
}

.gate__drawing {
  aspect-ratio: 264 / 272;
  background-size: 500% 100%;
}

@media (max-width: 700px) {
  .gate {
    grid-template-columns: 1fr;
  }

  .gate__drawing {
    order: -1;
    width: min(100%, 13rem);
  }

  .gate__actions .sign {
    width: 100%;
  }
}
</style>
