<script setup lang="ts">
import { computed } from 'vue'
import SplitFlap from '@/components/board/SplitFlap.vue'
import { t } from '@/i18n'
import type { Seat } from '@/utils/seats'

const props = defineProps<{ seat?: Seat }>()

// boarding is open; once a seat is picked on the map, the gate calls it
const status = computed(() =>
  props.seat ? t('gate.call', { seat: props.seat.code }) : t('gate.open'),
)
</script>

<template>
  <div class="gate board-plate">
    <span class="gate__lamp" aria-hidden="true" />
    <span class="gate__label">{{ t('gate.label') }}</span>
    <SplitFlap class="gate__code" :segments="[{ text: 'AB' }]" when="visible" />
    <SplitFlap class="gate__status" :segments="[{ text: status, amber: true }]" when="visible" />
  </div>
</template>

<style scoped>
/* the sign over the contact gate: number on the left, status lit amber */
.gate {
  --cell: clamp(18px, 2.2vw, 28px);
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-3) var(--space-5);
  margin-bottom: var(--space-6);
}

.gate__lamp {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: var(--amber);
  box-shadow: 0 0 10px var(--amber);
  /* a slow blink, like the light over a gate that is boarding */
  animation: lamp 1.6s steps(1, end) infinite;
}

@keyframes lamp {
  50% {
    opacity: 0.25;
    box-shadow: none;
  }
}

.gate__label {
  color: var(--letter-dim);
  font-family: var(--font-board);
  font-size: 0.875rem;
  font-weight: 700;
  letter-spacing: 0.2em;
  text-transform: uppercase;
}

.gate__status {
  flex: 1 1 auto;
}

@media (prefers-reduced-motion: reduce) {
  .gate__lamp {
    animation: none;
  }
}
</style>
