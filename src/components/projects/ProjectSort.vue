<script setup lang="ts">
import { rattle } from '@/audio/flapSound'
import { t } from '@/i18n'

type Order = 'newest' | 'oldest' | 'az'
const ORDERS: Order[] = ['newest', 'oldest', 'az']

const model = defineModel<Order>({ required: true })

function choose(order: Order) {
  if (model.value === order) return
  model.value = order
  rattle()
}
</script>

<template>
  <div class="sort" role="group" :aria-label="t('sort.label')">
    <span class="sort__label" aria-hidden="true">{{ t('sort.short') }}</span>
    <button
      v-for="order in ORDERS"
      :key="order"
      type="button"
      :aria-pressed="model === order"
      @click="choose(order)"
    >
      {{ t(`sort.${order}`) }}
    </button>
  </div>
</template>

<style scoped>
/* the same small signs as the platform filter, without counts */
.sort {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2);
}

/* a column-head label, so the order never reads as more platforms */
.sort__label {
  margin-right: var(--space-2);
  color: var(--ink-soft);
  font-family: var(--font-board);
  font-size: 0.8125rem;
  font-weight: 700;
  letter-spacing: 0.2em;
  text-transform: uppercase;
}

button {
  display: inline-flex;
  align-items: center;
  gap: 0.6em;
  min-height: 48px;
  padding: var(--space-2) var(--space-4);
  border: 0;
  background: var(--board);
  color: var(--letter-dim);
  font-family: var(--font-board);
  font-size: 1.0625rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  cursor: pointer;
  transition:
    color var(--dur-fast) var(--ease-out),
    background-color var(--dur-fast) var(--ease-out);
}

button::before {
  content: '';
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: var(--lamp-off);
  transition: background-color var(--dur-fast) var(--ease-out);
}

button:hover {
  color: var(--letter);
  background: var(--board-hover);
}

button[aria-pressed='true'] {
  color: var(--letter);
}

button[aria-pressed='true']::before {
  background: var(--amber);
}

/* phones: the three orders fit one row */
@media (max-width: 600px) {
  .sort {
    flex-wrap: nowrap;
    gap: var(--space-1);
  }

  .sort__label {
    display: none;
  }

  button {
    gap: 0.45em;
    padding-inline: var(--space-3);
    font-size: 0.9375rem;
    letter-spacing: 0.08em;
  }
}
</style>
