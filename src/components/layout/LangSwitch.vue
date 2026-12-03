<script setup lang="ts">
import { lang, setLang, t, type Lang } from '@/i18n'

const options: { value: Lang; label: string; name: string }[] = [
  { value: 'pt', label: 'PT', name: 'Português' },
  { value: 'en', label: 'EN', name: 'English' },
]
</script>

<template>
  <div class="lang" role="group" :aria-label="t('lang.label')">
    <button
      v-for="option in options"
      :key="option.value"
      type="button"
      :lang="option.value === 'pt' ? 'pt-BR' : 'en'"
      :aria-pressed="lang === option.value"
      @click="setLang(option.value)"
    >
      {{ option.label }}<span class="sr-only"> {{ option.name }}</span>
    </button>
  </div>
</template>

<style scoped>
/* two small signs; the chosen language has its lamp lit */
.lang {
  display: inline-flex;
  gap: var(--space-1);
}

button {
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
  cursor: pointer;
  transition: color var(--dur-fast) var(--ease-out);
}

button::before {
  content: '';
  width: 0.45em;
  height: 0.45em;
  border-radius: 1px;
  background: var(--lamp-off);
  transition: background-color var(--dur-fast) var(--ease-out);
}

button:hover {
  color: var(--letter);
}

button[aria-pressed='true'] {
  color: var(--letter);
}

button[aria-pressed='true']::before {
  background: var(--amber);
}
</style>
