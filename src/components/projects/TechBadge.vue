<script setup lang="ts">
defineProps<{ label: string }>()
</script>

<template>
  <span class="badge">{{ label }}</span>
</template>

<style scoped>
.badge {
  padding: 2px var(--space-2);
  border: 1px solid var(--rule);
  font-size: var(--text-label);
  color: var(--bone-muted);
}
</style>
