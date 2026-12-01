<script setup lang="ts">
import { useId } from 'vue'
import { profile } from '@/data/profile'

// the block shows twice on /sobre, so the label id must be unique
const labelId = useId()
</script>

<template>
  <div class="cv">
    <span :id="labelId" class="label">Currículo em PDF</span>
    <ul class="cv__list" :aria-labelledby="labelId">
      <li v-for="file in profile.cv" :key="file.href">
        <a
          :href="file.href"
          :hreflang="file.lang"
          :lang="file.lang"
          target="_blank"
          rel="noopener"
          class="button"
          >{{ file.text }}</a
        >
      </li>
    </ul>
  </div>
</template>

<style scoped>
.cv {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-3) var(--space-5);
}

.cv__list {
  display: flex;
  gap: var(--space-2);
  padding: 0;
  list-style: none;
}
</style>
