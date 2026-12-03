<script setup lang="ts">
import { flapClick } from '@/audio/flapSound'
import { night, setNight } from '@/utils/night'
import { t } from '@/i18n'

function toggle() {
  setNight(!night.value)
  flapClick()
}
</script>

<template>
  <button type="button" class="night" :aria-pressed="night" @click="toggle">
    {{ t('night.label') }}<span class="sr-only">{{ t('night.hint') }}</span>
  </button>
</template>

<style scoped>
/* same sign as the sound switch: a lamp that lights while the concourse is dark */
.night {
  display: inline-flex;
  align-items: center;
  gap: 0.45em;
  min-height: 44px;
  padding: 0 var(--space-2);
  border: 0;
  background: transparent;
  color: var(--letter-dim);
  font-family: var(--font-board);
  font-size: 1rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  cursor: pointer;
  transition: color var(--dur-fast) var(--ease-out);
}

.night::before {
  content: '';
  width: 0.45em;
  height: 0.45em;
  border-radius: 1px;
  background: var(--lamp-off);
  transition: background-color var(--dur-fast) var(--ease-out);
}

.night:hover,
.night[aria-pressed='true'] {
  color: var(--letter);
}

.night[aria-pressed='true']::before {
  background: var(--amber);
}
</style>
