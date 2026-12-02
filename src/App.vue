<script setup lang="ts">
import { RouterView } from 'vue-router'
import TheHeader from '@/components/layout/TheHeader.vue'
import TheFooter from '@/components/layout/TheFooter.vue'
</script>

<template>
  <TheHeader />
  <main class="container">
    <RouterView v-slot="{ Component, route }">
      <Transition name="page" mode="out-in">
        <div :key="route.path" :class="{ 'is-partidas': route.meta.partidas }">
          <component :is="Component" />
        </div>
      </Transition>
    </RouterView>
  </main>
  <TheFooter />
</template>

<style>
/* new page fades in; the old one leaves at once so navigation never waits */
.page-enter-active {
  transition: opacity 180ms var(--ease-out);
}

.page-enter-from {
  opacity: 0;
}
</style>
