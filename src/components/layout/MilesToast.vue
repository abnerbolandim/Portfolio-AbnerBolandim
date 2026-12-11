<script setup lang="ts">
import { onBeforeUnmount, ref, watch } from 'vue'
import { milesPing } from '@/audio/flapSound'
import { t } from '@/i18n'
import { arrivals } from '@/utils/miles'
import { PING, buzz } from '@/utils/haptics'

// one note at a time; the rest wait their turn
const SHOW_MS = 2600
const GAP_MS = 220
const current = ref<(typeof arrivals.value)[number]>()
let busy = false
let timer: ReturnType<typeof setTimeout> | undefined

function pump() {
  if (busy || !arrivals.value.length) return
  // a CV opens in a new tab: the note waits until the visitor comes back
  if (document.hidden) {
    document.addEventListener('visibilitychange', pump, { once: true })
    return
  }
  busy = true
  const [first, ...rest] = arrivals.value
  arrivals.value = rest
  current.value = first
  milesPing(!!first?.upgrade)
  buzz(PING)
  timer = setTimeout(() => {
    current.value = undefined
    // a short gap lets the old note leave before the next comes in
    timer = setTimeout(() => {
      busy = false
      pump()
    }, GAP_MS)
  }, SHOW_MS)
}

watch(arrivals, pump, { immediate: true })

onBeforeUnmount(() => {
  clearTimeout(timer)
  document.removeEventListener('visibilitychange', pump)
})
</script>

<template>
  <div class="miles-toast" role="status">
    <Transition name="toast">
      <p v-if="current" :key="current.feat" class="miles-toast__note">
        <span class="miles-toast__plus">+{{ current.miles }}</span>
        <span>
          {{ t('miles.unit') }} · {{ t(`miles.feat.${current.feat}`) }}
          <strong v-if="current.upgrade" class="miles-toast__up">{{
            t('miles.upgrade', { tier: t(`miles.tier.${current.upgrade}`) })
          }}</strong>
        </span>
      </p>
    </Transition>
  </div>
</template>

<style scoped>
/* a small board plate in the bottom corner, out of the way of the content */
.miles-toast {
  position: fixed;
  bottom: var(--space-4);
  left: var(--space-4);
  z-index: 25;
  pointer-events: none;
}

.miles-toast__note {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  max-width: min(24rem, calc(100vw - 32px));
  padding: var(--space-3) var(--space-4);
  background: var(--board);
  border: 4px solid var(--steel);
  box-shadow:
    inset 0 0 0 2px var(--hinge),
    0 16px 32px -16px rgb(22 23 26 / 0.6);
  color: var(--letter);
  font-family: var(--font-board);
  font-size: 1rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.miles-toast__plus {
  color: var(--amber);
  font-size: 1.375rem;
  font-variant-numeric: tabular-nums;
}

.miles-toast__up {
  display: block;
  color: var(--amber);
}

.toast-enter-active {
  transition:
    transform 220ms var(--ease-out),
    opacity 220ms var(--ease-out);
}

.toast-leave-active {
  transition:
    transform 160ms var(--ease-out),
    opacity 160ms var(--ease-out);
}

.toast-enter-from,
.toast-leave-to {
  transform: translateY(12px);
  opacity: 0;
}

@media (prefers-reduced-motion: reduce) {
  .toast-enter-from,
  .toast-leave-to {
    transform: none;
  }
}
</style>
