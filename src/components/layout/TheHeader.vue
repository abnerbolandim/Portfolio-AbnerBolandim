<script setup lang="ts">
import { RouterLink, useRoute } from 'vue-router'
import { profile } from '@/data/profile'

const route = useRoute()

// contato is an anchor on /sobre, so it never counts as the current page
const links = [
  { to: '/projetos', label: 'Projetos', match: '/projetos' },
  { to: '/sobre', label: 'Trajetória', match: '/sobre' },
  { to: '/sobre#contato', label: 'Contato' },
]

const isCurrent = (match?: string) => !!match && route.path.startsWith(match)
</script>

<template>
  <header class="header">
    <div class="container header__inner">
      <RouterLink to="/" class="header__name">{{ profile.name }}</RouterLink>
      <nav class="header__nav" aria-label="Navegação principal">
        <template v-for="(link, i) in links" :key="link.to">
          <span v-if="i" class="header__dot" aria-hidden="true">·</span>
          <RouterLink v-slot="{ href, navigate }" :to="link.to" custom>
            <a
              :href="href"
              :aria-current="isCurrent(link.match) ? 'page' : undefined"
              class="header__link"
              @click="navigate"
              >{{ link.label }}</a
            >
          </RouterLink>
        </template>
      </nav>
    </div>
  </header>
</template>

<style scoped>
.header__inner {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: var(--space-3) var(--space-6);
  padding-block: var(--space-6) var(--space-4);
}

.header__name {
  font-family: var(--font-display);
  font-size: var(--text-lg);
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  text-decoration: none;
}

.header__nav {
  display: flex;
  align-items: baseline;
  gap: var(--space-3);
  font-family: var(--font-display);
  font-size: var(--text-sm);
  font-weight: 500;
  letter-spacing: var(--tracking-label);
  text-transform: uppercase;
}

.header__dot {
  color: var(--bone-faint);
}

.header__link {
  position: relative;
  padding-block: var(--space-2);
  color: var(--bone-muted);
  text-decoration: none;
  transition: color var(--dur-fast) var(--ease-out);
}

.header__link:hover {
  color: var(--bone);
}

/* current page: the doubled sodium line */
.header__link[aria-current='page'] {
  color: var(--bone);
}

.header__link[aria-current='page']::after {
  content: '';
  position: absolute;
  left: 0;
  right: var(--tracking-label);
  bottom: 2px;
  height: 1px;
  background: var(--em-sodium);
  box-shadow: 0 3px 0 var(--em-sodium);
}
</style>
