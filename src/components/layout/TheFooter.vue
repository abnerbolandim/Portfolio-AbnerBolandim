<script setup lang="ts">
import StationClock from '@/components/board/StationClock.vue'
import PassportStrip from '@/components/layout/PassportStrip.vue'
import KeyboardShortcuts from '@/components/layout/KeyboardShortcuts.vue'
import ControlTower from '@/components/layout/ControlTower.vue'
import NightSwitch from '@/components/layout/NightSwitch.vue'
import { profile } from '@/data/profile'
import { t } from '@/i18n'
import { ref } from 'vue'
import { flapClick } from '@/audio/flapSound'
import { openQuick } from '@/utils/quick'

const year = new Date().getFullYear()

// most people have no mail app set up, so mailto alone often does nothing:
// the click also copies the address and says so
const copied = ref(false)
let timer: ReturnType<typeof setTimeout> | undefined

async function copyEmail(contact: { href: string; text: string }) {
  if (!contact.href.startsWith('mailto:')) return
  try {
    await navigator.clipboard.writeText(contact.text)
  } catch {
    return // no clipboard: the mailto link is all we have
  }
  copied.value = true
  flapClick()
  clearTimeout(timer)
  timer = setTimeout(() => (copied.value = false), 2400)
}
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
          @click="copyEmail(contact)"
          >{{
            copied && contact.href.startsWith('mailto:')
              ? t('footer.copied') + ' ✓'
              : contact.label
          }}</a
        >
        <button type="button" class="footer__quick" @click="openQuick">
          {{ t('quick.footer') }}
        </button>
      </nav>
      <p class="sr-only" aria-live="polite">{{ copied ? t('contact.emailCopied') : '' }}</p>
      <ControlTower />
      <KeyboardShortcuts />
      <NightSwitch class="footer__night" />
      <span class="footer__years">2020 — {{ year }}</span>
    </div>
    <!-- a small clue for the curious: typing on a computer, tapping on a phone -->
    <p class="container footer__psst">
      <span class="footer__psst-keys">{{ t('secret.hintKeys') }}</span>
      <span class="footer__psst-touch">{{ t('secret.hintTouch') }}</span>
    </p>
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

/* the recruiter summary, the one lit sign in the row */
.footer__quick {
  min-height: 44px;
  padding: 0;
  border: 0;
  background: none;
  color: var(--amber);
  font: inherit;
  letter-spacing: inherit;
  text-transform: inherit;
  cursor: pointer;
}

.footer__quick:hover {
  color: var(--amber-hover);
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

.footer__psst {
  max-width: none;
  padding-bottom: var(--space-4);
  color: var(--letter-dim);
  font-family: var(--font-text);
  font-size: 0.8125rem;
  font-weight: 500;
  font-style: italic;
  letter-spacing: 0.02em;
  text-transform: none;
}

.footer__psst-touch {
  display: none;
}

@media (hover: none) and (pointer: coarse) {
  .footer__psst-keys {
    display: none;
  }

  .footer__psst-touch {
    display: inline;
  }
}

.footer__years {
  color: var(--amber);
  font-variant-numeric: tabular-nums;
}
</style>
