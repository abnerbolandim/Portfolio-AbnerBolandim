<script setup lang="ts">
import { RouterLink } from 'vue-router'
</script>

<template>
  <section class="missing">
    <h1 class="missing__title">Página não encontrada</h1>
    <p class="missing__text">
      Nada registrado neste endereço. Talvez o link esteja errado ou a página tenha mudado de lugar.
    </p>
    <div class="missing__actions">
      <RouterLink to="/" class="button button--primary">Ir para o início</RouterLink>
      <RouterLink to="/projetos" class="button">Ver projetos</RouterLink>
    </div>
  </section>
</template>

<style scoped>
.missing {
  position: relative;
  max-width: 44rem;
  padding: var(--space-7) 0 var(--space-7) var(--space-6);
  border-left: 1px dashed var(--bone-faint);
}

.missing__title {
  font-size: clamp(2.5rem, 7vw, 4.5rem);
  font-weight: 700;
}

.missing__text {
  margin-top: var(--space-4);
  font-size: var(--text-lg);
  color: var(--bone-muted);
}

.missing__actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-3);
  margin-top: var(--space-6);
}
</style>
