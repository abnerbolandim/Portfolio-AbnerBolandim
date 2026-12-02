<script setup lang="ts">
import { ref } from 'vue'
import { profile } from '@/data/profile'

const copied = ref(false)
let timer: ReturnType<typeof setTimeout> | undefined

async function copyEmail(email: string) {
  try {
    await navigator.clipboard.writeText(email)
    copied.value = true
    clearTimeout(timer)
    timer = setTimeout(() => (copied.value = false), 1800)
  } catch {
    // no clipboard access: the mailto link still works
  }
}
</script>

<template>
  <ul class="contacts">
    <li v-for="contact in profile.contacts" :key="contact.label" class="contacts__item">
      <span class="contacts__label">{{ contact.label }}</span>
      <a
        :href="contact.href"
        :target="contact.href.startsWith('http') ? '_blank' : undefined"
        rel="noopener"
        class="contacts__link"
        >{{ contact.text }}</a
      >
      <button
        v-if="contact.href.startsWith('mailto:')"
        type="button"
        class="contacts__copy"
        @click="copyEmail(contact.text)"
      >
        {{ copied ? 'Copiado' : 'Copiar' }}
      </button>
    </li>
  </ul>
  <p class="sr-only" aria-live="polite">{{ copied ? 'E-mail copiado' : '' }}</p>
</template>

<style scoped>
.contacts {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--space-2);
  padding: 0;
  list-style: none;
}

/* each channel is a black sign; its lamp lights when you point at it */
.contacts__item {
  position: relative;
  display: grid;
  align-content: start;
  gap: var(--space-2);
  padding: var(--space-4) var(--space-5) var(--space-5);
  background: var(--board);
  color: var(--letter);
  transition: background-color var(--dur-fast) var(--ease-out);
}

/* the e-mail is the main channel and gets the whole first row */
.contacts__item:first-child {
  grid-column: 1 / -1;
}

.contacts__item:hover,
.contacts__item:focus-within {
  background: #1a1b1d;
}

.contacts__label {
  display: inline-flex;
  align-items: center;
  gap: 0.6em;
  color: var(--letter-dim);
  font-family: var(--font-board);
  font-size: 0.875rem;
  font-weight: 700;
  letter-spacing: 0.2em;
  text-transform: uppercase;
}

.contacts__label::before {
  content: '';
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: #34363a;
  transition: background-color var(--dur-fast) var(--ease-out);
}

.contacts__item:hover .contacts__label::before,
.contacts__item:focus-within .contacts__label::before {
  background: var(--amber);
}

.contacts__link {
  color: var(--letter);
  font-family: var(--font-board);
  font-size: clamp(1.25rem, 1.7vw, 1.5rem);
  font-weight: 700;
  letter-spacing: 0.01em;
  overflow-wrap: break-word;
  text-decoration: none;
}

.contacts__link:hover {
  color: var(--amber);
}

.contacts__link:focus-visible,
.contacts__copy:focus-visible {
  outline: 3px solid var(--amber);
  outline-offset: 0;
  box-shadow: 0 0 0 6px var(--ink);
}

.contacts__copy {
  justify-self: start;
  min-height: 36px;
  padding: var(--space-1) var(--space-3);
  border: 0;
  background: var(--flap);
  color: var(--amber);
  font-family: var(--font-board);
  font-size: 0.9375rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  cursor: pointer;
  transition: background-color var(--dur-fast) var(--ease-out);
}

.contacts__copy:hover {
  background: var(--steel-dark);
}

@media (max-width: 900px) {
  .contacts {
    grid-template-columns: 1fr;
  }
}
</style>
