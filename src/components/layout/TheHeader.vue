<script setup lang="ts">
import { RouterLink, useRoute } from 'vue-router'
import { profile } from '@/data/profile'
import LangSwitch from '@/components/layout/LangSwitch.vue'
import SoundSwitch from '@/components/layout/SoundSwitch.vue'
import NightSwitch from '@/components/layout/NightSwitch.vue'
import { t } from '@/i18n'
import { tapName } from '@/utils/secret'

const route = useRoute()

// contato is an anchor on /sobre, so it never counts as the current page
const links = [
  { to: '/', label: 'nav.departures', match: '/' },
  { to: '/projetos', label: 'nav.projects', match: '/projetos' },
  { to: '/sobre', label: 'nav.journey', match: '/sobre' },
  { to: '/sobre#contato', label: 'nav.contact', match: '' },
] as const

const isCurrent = (match?: string) =>
  !!match && (match === '/' ? route.path === '/' : route.path.startsWith(match))
</script>

<template>
  <header class="header">
    <div class="container header__inner">
      <div class="header__brand">
        <RouterLink to="/" class="header__name" @click="tapName">{{ profile.name }}</RouterLink>
      </div>
      <nav class="header__nav" :aria-label="t('nav.main')">
        <template v-for="link in links" :key="link.to">
          <RouterLink v-slot="{ href, navigate }" :to="link.to" custom>
            <a
              :href="href"
              :aria-current="isCurrent(link.match) ? 'page' : undefined"
              class="header__link"
              @click="navigate"
              >{{ t(link.label) }}</a
            >
          </RouterLink>
        </template>
      </nav>
      <div class="header__lang">
        <NightSwitch class="header__night" />
        <SoundSwitch />
        <LangSwitch />
      </div>
    </div>
  </header>
</template>

<style scoped>
/* the concourse signage strip: black board, steel edge, amber lamp on the current page */
.header {
  background: var(--board);
  border-bottom: 4px solid var(--steel);
  color: var(--letter);
  font-family: var(--font-board);
  text-transform: uppercase;
}

.header__inner {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-2) var(--space-6);
  padding-block: var(--space-3);
}

.header__brand {
  display: flex;
  align-items: center;
  gap: var(--space-6);
}

.header__name {
  display: inline-flex;
  white-space: nowrap;
  align-items: center;
  min-height: 44px;
  color: var(--letter);
  font-size: 1.375rem;
  font-weight: 800;
  letter-spacing: 0.06em;
  text-decoration: none;
}

.header__nav {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-1) var(--space-5);
  font-size: 1.0625rem;
  font-weight: 700;
  letter-spacing: 0.16em;
}

.header__link {
  display: inline-flex;
  align-items: center;
  gap: 0.55em;
  min-height: 44px;
  color: var(--letter-dim);
  text-decoration: none;
  transition: color var(--dur-fast) var(--ease-out);
}

/* every link has a lamp; only the current page lights it */
.header__link::before {
  content: '';
  width: 0.5em;
  height: 0.5em;
  border-radius: 1px;
  background: var(--lamp-off);
  transition: background-color var(--dur-fast) var(--ease-out);
}

.header__link:hover {
  color: var(--letter);
}

.header__link[aria-current='page'] {
  color: var(--letter);
}

.header__link[aria-current='page']::before {
  background: var(--amber);
}

/* sound and language sit together at the end of the strip */
.header__lang {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
}

/* desktop: name, menu, language in one row */
.header__nav {
  margin-left: auto;
}

/* smaller screens: name and language on the first row, the menu below */
@media (max-width: 960px) {
  .header__brand {
    flex: 1;
  }

  .header__inner {
    column-gap: var(--space-3);
  }

  .header__lang {
    order: 2;
  }

  .header__nav {
    order: 3;
    flex-basis: 100%;
    margin-left: 0;
  }
}

@media (max-width: 600px) {
  /* phones: the four signs fit one row under the name */
  .header__nav {
    flex-wrap: nowrap;
    gap: 0 var(--space-3);
    font-size: 0.8125rem;
    letter-spacing: 0.06em;
  }

  .header__link {
    gap: 0.4em;
    min-height: 44px;
  }
}

/* the smallest phones: the menu may take two rows instead of running off the edge */
/* phones: the switches pack a little tighter, so SOUND · PT · EN still sits beside the name */
@media (max-width: 600px) {
  .header__lang {
    gap: 0;
  }

  .header__lang :deep(button) {
    padding-inline: 6px;
    letter-spacing: 0.08em;
  }

  .header__lang :deep(.lang) {
    gap: 0;
  }

  /* no room beside the name on phones: the night switch moves to the footer */
  .header__lang .header__night {
    display: none;
  }
}

@media (max-width: 360px) {
  .header__nav {
    flex-wrap: wrap;
  }
}
</style>
