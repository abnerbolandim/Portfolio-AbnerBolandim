<script setup lang="ts">
import { RouterView } from 'vue-router'
import TheHeader from '@/components/layout/TheHeader.vue'
import TheFooter from '@/components/layout/TheFooter.vue'
import { t } from '@/i18n'
</script>

<template>
  <a class="skip-link" href="#conteudo">{{ t('skip') }}</a>
  <TheHeader />
  <main id="conteudo" class="container" tabindex="-1">
    <RouterView v-slot="{ Component, route }">
      <Transition name="page" mode="out-in">
        <div :key="route.path">
          <component :is="Component" />
        </div>
      </Transition>
    </RouterView>
  </main>
  <TheFooter />
</template>

<style>
/* first Tab stop: hidden until a keyboard reaches it */
.skip-link {
  position: absolute;
  top: var(--space-2);
  left: var(--space-2);
  z-index: 10;
  padding: var(--space-3) var(--space-5);
  background: var(--amber);
  color: var(--ink);
  font-family: var(--font-board);
  font-size: 1.0625rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  text-decoration: none;
  transform: translateY(-200%);
}

.skip-link:focus-visible {
  transform: none;
}

main:focus {
  outline: none;
}

/* new page fades in; the old one leaves at once so navigation never waits */
.page-enter-active {
  transition: opacity 180ms var(--ease-out);
}

.page-enter-from {
  opacity: 0;
}
</style>
