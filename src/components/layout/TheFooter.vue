<script setup lang="ts">
import StationClock from '@/components/board/StationClock.vue'
import PassportStrip from '@/components/layout/PassportStrip.vue'
import KeyboardShortcuts from '@/components/layout/KeyboardShortcuts.vue'
import NightSwitch from '@/components/layout/NightSwitch.vue'
import { profile } from '@/data/profile'
import { t } from '@/i18n'

const year = new Date().getFullYear()
</script>

<template>
  <footer class="footer">
    <div class="container"><PassportStrip /></div>
    <div class="container footer__inner">
      <StationClock :place="`${profile.location} · ${t('footer.country')}`" />
      <nav class="footer__links" :aria-label="t('footer.nav')">
        <a
          v-for="contact in profile.contacts"
          :key="contact.label"
          :href="contact.href"
          :target="contact.href.startsWith('http') ? '_blank' : undefined"
          rel="noopener"
          >{{ contact.label }}</a
        >
      </nav>
      <KeyboardShortcuts />
      <NightSwitch class="footer__night" />
      <span class="footer__years">2020 — {{ year }}</span>
    </div>
  </footer>
</template>

<style scoped>
/* the clock band at the foot of the concourse */
.footer {
  background: var(--board);
  border-top: 4px solid var(--steel);
  color: var(--letter-dim);
  font-family: var(--font-board);
  font-size: 1rem;
  font-weight: 700;
  letter-spacing: 0.16em;
  text-transform: uppercase;
}

.footer__inner {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-2) var(--space-6);
  padding-block: var(--space-4);
}

.footer__links {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-1) var(--space-5);
}

.footer__links a {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  color: var(--letter);
  text-decoration: none;
  transition: color var(--dur-fast) var(--ease-out);
}

.footer__links a:hover {
  color: var(--amber);
}

/* the phone copy of the night switch (the header has it on wider screens) */
.footer .footer__night {
  display: none;
  padding: 0;
}

@media (max-width: 600px) {
  .footer .footer__night {
    display: inline-flex;
  }
}

.footer__years {
  color: var(--amber);
  font-variant-numeric: tabular-nums;
}
</style>
