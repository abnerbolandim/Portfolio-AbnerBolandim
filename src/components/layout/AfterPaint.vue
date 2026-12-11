<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { isBooting, whenPainted } from '@/utils/later'

const shown = ref(!isBooting())
onMounted(() => {
  if (!shown.value) whenPainted(() => (shown.value = true))
})
</script>

<template>
  <slot v-if="shown" />
  <div v-else class="after-paint" aria-hidden="true" />
</template>

<style scoped>
.after-paint {
  min-height: 100vh;
}
</style>
