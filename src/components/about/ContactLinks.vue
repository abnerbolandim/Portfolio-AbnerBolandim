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
      <span class="label">{{ contact.label }}</span>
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
  grid-template-columns: minmax(20rem, 1.6fr) repeat(2, minmax(11rem, 1fr));
  gap: var(--space-3);
  padding: 0;
  list-style: none;
}

.contacts__item {
  position: relative;
  display: grid;
  align-content: start;
  gap: var(--space-2);
  padding: var(--space-5);
  background: var(--ash);
  border-left: 2px solid var(--bone-faint);
  transition: border-color var(--dur-fast) var(--ease-out);
}

.contacts__item:hover {
  border-left-color: var(--em-sodium);
}

.contacts__link {
  font-family: var(--font-display);
  font-size: var(--text-lg);
  font-weight: 600;
  overflow-wrap: break-word;
  text-decoration: none;
}

.contacts__link:hover {
  text-decoration: underline;
  text-decoration-color: var(--em-sodium);
}

.contacts__copy {
  justify-self: start;
  padding: var(--space-1) 0;
  border: 0;
  background: none;
  color: var(--bone-muted);
  font-size: var(--text-sm);
  text-decoration: underline;
  text-decoration-color: var(--rule);
  text-underline-offset: 0.3em;
  cursor: pointer;
}

.contacts__copy:hover {
  color: var(--bone);
}

@media (max-width: 900px) {
  .contacts {
    grid-template-columns: 1fr;
  }
}
</style>
