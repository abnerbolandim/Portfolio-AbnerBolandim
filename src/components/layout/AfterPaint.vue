<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { isBooting, whenPainted } from '@/utils/later'

// on the first load the content waits its turn; a screen of empty room keeps it below the fold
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
