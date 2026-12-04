<script setup lang="ts">
import { useId } from 'vue'
import { profile } from '@/data/profile'
import { t } from '@/i18n'
import { earn } from '@/utils/miles'

// the block shows twice on /sobre, so the label id must be unique
const labelId = useId()
</script>

<template>
  <div class="cv">
    <span :id="labelId" class="cv__label">{{ t('cv.label') }}</span>
    <ul class="cv__list" :aria-labelledby="labelId">
      <li v-for="file in profile.cv" :key="file.href">
        <a
          :href="file.href"
          :hreflang="file.lang"
          :lang="file.lang"
          target="_blank"
          rel="noopener"
          class="cv__link"
          @click="earn('cv')"
          @auxclick="earn('cv')"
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

.cv__label {
  color: var(--ink-soft);
  font-family: var(--font-board);
  font-size: 1rem;
  font-weight: 700;
  letter-spacing: 0.16em;
  text-transform: uppercase;
}

.cv__list {
  display: flex;
  gap: var(--space-2);
  padding: 0;
  list-style: none;
}

.cv__link {
  display: inline-flex;
  align-items: center;
  min-height: 48px;
  padding: var(--space-2) var(--space-5);
  background: var(--board);
  color: var(--letter);
  font-family: var(--font-board);
  font-size: 1.0625rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  text-decoration: none;
  transition: background-color var(--dur-fast) var(--ease-out);
}

.cv__link:hover {
  background: var(--steel-dark);
}
</style>
