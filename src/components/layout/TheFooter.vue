<script setup lang="ts">
import { profile } from '@/data/profile'

const year = new Date().getFullYear()
</script>

<template>
  <footer class="footer">
    <div class="container footer__inner">
      <span>{{ profile.location }} · Brasil</span>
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
      <span class="footer__years">2020 — {{ year }}</span>
    </div>
  </footer>
</template>

<style scoped>
.footer {
  border-top: 1px solid var(--rule);
  font-family: var(--font-display);
  font-size: var(--text-sm);
  letter-spacing: var(--tracking-label);
  text-transform: uppercase;
  color: var(--bone-muted);
}

.footer__inner {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3) var(--space-6);
  padding-block: var(--space-6);
}

.footer__links {
  display: flex;
  gap: var(--space-5);
}

.footer__links a {
  padding-block: var(--space-2);
  color: var(--bone);
}

.footer__years {
  font-variant-numeric: tabular-nums;
}
</style>
