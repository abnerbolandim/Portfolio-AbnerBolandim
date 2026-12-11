<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { SHAPE } from '@/utils/plane'
import { skyAt, type Sky } from '@/utils/sky'

// a strip of terminal glass under the header: the visitor's own sky behind the steel
// mullions, and now and then a plane crossing it. decoration only
const sky = ref<Sky>(skyAt(new Date().getHours()))
let timer: ReturnType<typeof setInterval> | undefined

onMounted(() => {
  // the light changes slowly; a look every few minutes is plenty
  timer = setInterval(() => (sky.value = skyAt(new Date().getHours())), 5 * 60_000)
})
onBeforeUnmount(() => clearInterval(timer))
</script>

<template>
  <div class="sky" :data-sky="sky" aria-hidden="true">
    <svg class="sky__plane" viewBox="-12 -10 24 20" width="22" height="18">
      <path :d="SHAPE" />
    </svg>
  </div>
</template>

<style scoped>
.sky {
  position: relative;
  height: 44px;
  overflow: hidden;
  border-bottom: 4px solid var(--steel);
  background: var(--sky);
}

/* the steel mullions of the terminal windows, drawn over the sky */
.sky::after {
  content: '';
  position: absolute;
  inset: 0;
  background: repeating-linear-gradient(
    90deg,
    var(--steel) 0 5px,
    transparent 5px 140px
  );
  box-shadow: inset 0 6px 8px -6px rgb(0 0 0 / 0.5);
}

[data-sky='dawn'] {
  --sky: linear-gradient(#3a4a7a, #e8957a 70%, #f6c98a);
}

[data-sky='day'] {
  --sky: linear-gradient(#5ea6e0, #b9ddf4);
}

[data-sky='dusk'] {
  --sky: linear-gradient(#3e3670, #c8677a 65%, #f0a668);
}

/* night: deep blue and a scatter of small stars */
[data-sky='night'] {
  --sky:
    radial-gradient(1px 1px at 12% 30%, #fff 50%, transparent 51%),
    radial-gradient(1px 1px at 31% 65%, #fff 50%, transparent 51%),
    radial-gradient(1.5px 1.5px at 47% 22%, #fff 50%, transparent 51%),
    radial-gradient(1px 1px at 63% 58%, #fff 50%, transparent 51%),
    radial-gradient(1px 1px at 78% 28%, #fff 50%, transparent 51%),
    radial-gradient(1.5px 1.5px at 91% 70%, #fff 50%, transparent 51%),
    linear-gradient(#0b1430, #1d2b4f);
}

/* a small plane crosses now and then: on its way for a few seconds, then a long quiet */
.sky__plane {
  position: absolute;
  top: 12px;
  left: 0;
  fill: rgb(22 23 26 / 0.55);
  translate: -40px 0;
  animation: cross 40s linear infinite;
  animation-delay: 6s;
}

[data-sky='night'] .sky__plane {
  fill: rgb(242 240 234 / 0.55);
}

@keyframes cross {
  0% {
    translate: -40px 4px;
  }
  30%,
  100% {
    translate: calc(100vw + 40px) -6px;
  }
}

@media (max-width: 600px) {
  .sky {
    height: 28px;
  }

  .sky::after {
    background: repeating-linear-gradient(90deg, var(--steel) 0 4px, transparent 4px 96px);
  }

  .sky__plane {
    top: 5px;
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
