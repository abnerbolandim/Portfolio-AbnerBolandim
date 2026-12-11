<script setup lang="ts">
import { defineAsyncComponent, onBeforeUnmount, onMounted, ref } from 'vue'
import { RouterView } from 'vue-router'
import TheHeader from '@/components/layout/TheHeader.vue'
import TheFooter from '@/components/layout/TheFooter.vue'
import SecretBoard from '@/components/layout/SecretBoard.vue'
import MilesToast from '@/components/layout/MilesToast.vue'
import FrequentFlyer from '@/components/layout/FrequentFlyer.vue'
import LostBag from '@/components/layout/LostBag.vue'
import AfterPaint from '@/components/layout/AfterPaint.vue'
import RunwayScroll from '@/components/layout/RunwayScroll.vue'
import FlightJourney from '@/components/layout/FlightJourney.vue'
import TerminalSky from '@/components/layout/TerminalSky.vue'
import { t } from '@/i18n'
import { rattle } from '@/audio/flapSound'
import { endBoot } from '@/utils/later'
import { planeOn } from '@/utils/plane'
import { startMagnets } from '@/utils/magnet'
import { startTilt, stopTilt } from '@/utils/tilt'
import { openQuick, quickOpen, wantsQuick } from '@/utils/quick'

const CursorPlane = defineAsyncComponent(() => import('@/components/layout/CursorPlane.vue'))
const QuickView = defineAsyncComponent(() => import('@/components/layout/QuickView.vue'))
const SecurityCam = defineAsyncComponent(() => import('@/components/layout/SecurityCam.vue'))
const hasMouse = ref(false)
let stopMagnets: (() => void) | undefined
onMounted(() => {
  hasMouse.value = window.matchMedia?.('(hover: hover) and (pointer: fine)').matches ?? false
  const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  if (hasMouse.value && !still) stopMagnets = startMagnets()
  if (!hasMouse.value) startTilt()
  if (wantsQuick()) openQuick()
})
onBeforeUnmount(() => {
  stopMagnets?.()
  stopTilt()
})

onMounted(endBoot)
</script>

<template>
  <a class="skip-link" href="#conteudo">{{ t('skip') }}</a>
  <TheHeader />
  <TerminalSky />
  <main id="conteudo" class="container" tabindex="-1">
    <RouterView v-slot="{ Component, route }">
      <Transition name="page" mode="out-in" @enter="rattle()">
        <div :key="route.path">
          <component :is="Component" />
        </div>
      </Transition>
    </RouterView>
  </main>
  <LostBag />
  <AfterPaint>
    <TheFooter />
  </AfterPaint>
  <SecretBoard />
  <MilesToast />
  <FrequentFlyer />
  <RunwayScroll />
  <FlightJourney />
  <CursorPlane v-if="hasMouse && planeOn" />
  <SecurityCam v-if="hasMouse" />
  <QuickView v-if="quickOpen" />
</template>

<style>
.skip-link {
  position: absolute;
  top: var(--space-2);
  left: var(--space-2);
  z-index: 10;
  padding: var(--space-3) var(--space-5);
  background: var(--amber);
  color: var(--dark-ink);
  font-family: var(--font-board);
  font-size: 1.0625rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  text-decoration: none;
  transform: translateY(-200%);
}

.skip-link:focus-visible {
  transform: none;
}

main:focus {
  outline: none;
}

@property --slat {
  syntax: '<percentage>';
  inherits: false;
  initial-value: 100%;
}

.page-enter-active {
  mask-image: linear-gradient(to bottom, #000 var(--slat), transparent var(--slat));
  mask-size: 100% 48px;
  mask-repeat: repeat-y;
  animation: slats 260ms var(--ease-out);
}

@keyframes slats {
  from {
    --slat: 0%;
  }
  to {
    --slat: 100%;
  }
}

@media (prefers-reduced-motion: reduce) {
  .page-enter-active {
    mask-image: none;
    animation: none;
    transition: opacity 180ms var(--ease-out);
  }

  .page-enter-from {
    opacity: 0;
  }
}
</style>
