<script setup lang="ts">
import { setSound, soundOn } from '@/audio/flapSound'
import { t } from '@/i18n'
</script>

<template>
  <button type="button" class="sound" :aria-pressed="soundOn" @click="setSound(!soundOn)">
    {{ t('sound.label') }}<span class="sr-only">{{ t('sound.hint') }}</span>
  </button>
</template>

<style scoped>
/* a small sign with its own lamp, lit while the flaps make noise */
.sound {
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

.sound::before {
  content: '';
  width: 0.45em;
  height: 0.45em;
  border-radius: 1px;
  background: var(--lamp-off);
  transition: background-color var(--dur-fast) var(--ease-out);
}

.sound:hover,
.sound[aria-pressed='true'] {
  color: var(--letter);
}

.sound[aria-pressed='true']::before {
  background: var(--amber);
}
</style>
