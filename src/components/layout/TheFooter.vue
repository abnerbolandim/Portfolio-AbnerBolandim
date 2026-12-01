<script setup lang="ts">
import { profile } from '@/data/profile'

const year = new Date().getFullYear()
</script>

<template>
  <footer class="footer">
    <div class="container footer__inner">
      <span>© {{ year }} {{ profile.name }}</span>
      <nav class="footer__links" aria-label="Contato">
        <a
          v-for="contact in profile.contacts"
          :key="contact.label"
          :href="contact.href"
          :target="contact.href.startsWith('http') ? '_blank' : undefined"
          rel="noopener"
          >{{ contact.label }}</a
        >
      </nav>
    </div>
  </footer>
</template>

<style scoped>
.footer {
  border-top: 1px solid var(--color-border);
  color: var(--color-muted);
  font-size: 0.875rem;
}

.footer__inner {
  display: flex;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px;
  padding-block: 24px;
}

.footer__links {
  display: flex;
  gap: 20px;
}
</style>
