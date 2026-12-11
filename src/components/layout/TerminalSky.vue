<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { SHAPE } from '@/utils/plane'
import { skyAt, type Sky } from '@/utils/sky'
import { t } from '@/i18n'

const sky = ref<Sky>(skyAt(new Date().getHours()))
let timer: ReturnType<typeof setInterval> | undefined

const planeMask = `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' viewBox='-12 -10 24 20'><path d='${SHAPE}'/></svg>`,
)}")`

onMounted(() => {
  timer = setInterval(() => (sky.value = skyAt(new Date().getHours())), 5 * 60_000)
})
onBeforeUnmount(() => clearInterval(timer))
</script>

<template>
  <div class="sky" :data-sky="sky" aria-hidden="true">
    <span class="sky__body" />
    <span class="sky__plane" :style="{ '--shape': planeMask }" />
    <span class="sky__label">
      {{ t('sky.label') }} <b>{{ t(`sky.${sky}`) }}</b>
    </span>
  </div>
</template>

<style scoped>
.sky {
  --pitch: 5px;
  --dot: 1.15px;
  position: relative;
  height: 48px;
  overflow: hidden;
  border-bottom: 4px solid var(--steel);
  background:
    radial-gradient(circle, var(--lamp-off) var(--dot), transparent calc(var(--dot) + 0.5px)) 0 0 /
      var(--pitch) var(--pitch),
    var(--board);
}

.sky__body,
.sky__plane {
  position: absolute;
  inset: 0;
  background: radial-gradient(circle, var(--led) var(--dot), transparent calc(var(--dot) + 0.5px)) 0
    0 / var(--pitch) var(--pitch);
}

.sky__body {
  --led: var(--amber);
  mask: radial-gradient(circle 18px at var(--at), #000 98%, transparent 100%);
}

[data-sky='day'] .sky__body {
  --at: 74% 24px;
}

[data-sky='dawn'] .sky__body {
  --at: 40% 46px;
}

[data-sky='dusk'] .sky__body {
  --at: 82% 46px;
}

[data-sky='night'] .sky__body {
  --led: var(--letter);
  mask:
    radial-gradient(circle 13px at 70% 24px, #000 98%, transparent 100%),
    radial-gradient(circle 4px at 12% 12px, #000 98%, transparent 100%),
    radial-gradient(circle 4px at 27% 36px, #000 98%, transparent 100%),
    radial-gradient(circle 4px at 41% 12px, #000 98%, transparent 100%),
    radial-gradient(circle 4px at 55% 36px, #000 98%, transparent 100%),
    radial-gradient(circle 4px at 86% 12px, #000 98%, transparent 100%),
    radial-gradient(circle 4px at 95% 36px, #000 98%, transparent 100%);
}

.sky__plane {
  --led: var(--letter);
  mask: var(--shape) no-repeat;
  mask-size: 50px 42px;
  mask-position: -80px 1px;
  animation: cross 40s linear infinite;
  animation-delay: 6s;
}

@keyframes cross {
  0% {
    mask-position: -80px 3px;
  }
  30%,
  100% {
    mask-position: calc(100% + 80px) -1px;
  }
}

.sky__label {
  position: absolute;
  top: 50%;
  left: max(var(--gutter), calc((100% - var(--max-width)) / 2 + var(--gutter)));
  padding: 3px 10px;
  background: var(--board);
  color: var(--letter-dim);
  font-family: var(--font-board);
  font-size: 0.8125rem;
  font-weight: 700;
  letter-spacing: 0.2em;
  text-transform: uppercase;
  translate: 0 -50%;
}

.sky__label b {
  color: var(--letter);
  font-weight: 800;
}

@media (max-width: 600px) {
  .sky {
    --pitch: 4px;
    --dot: 0.95px;
    height: 36px;
  }

  [data-sky='day'] .sky__body {
    --at: 82% 18px;
  }

  [data-sky='dawn'] .sky__body,
  [data-sky='dusk'] .sky__body {
    --at: 86% 36px;
  }

  .sky__label {
    font-size: 0.6875rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  .sky__plane {
    display: none;
  }
}

@media print {
  .sky {
    display: none;
  }
}
</style>
