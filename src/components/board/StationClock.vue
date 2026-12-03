<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import SplitFlap from './SplitFlap.vue'
import { t } from '@/i18n'

const props = withDefaults(defineProps<{ timeZone?: string; place?: string }>(), {
  timeZone: 'America/Sao_Paulo',
  place: "Santa Bárbara d'Oeste",
})

const format = new Intl.DateTimeFormat('pt-BR', {
  hour: '2-digit',
  minute: '2-digit',
  timeZone: props.timeZone,
})

// the visit starts when the visitor arrives and survives moving between pages
function arrival() {
  try {
    const saved = Number(sessionStorage.getItem('arrived'))
    if (saved) return saved
    sessionStorage.setItem('arrived', String(Date.now()))
  } catch {
    // no storage: count from this page
  }
  return Date.now()
}

const arrived = arrival()
const now = ref(Date.now())
// a click flips the clock to how long the visitor has waited on the platform
const waiting = ref(false)

const time = computed(() => format.format(now.value))
const waited = computed(() => {
  const minutes = Math.max(0, Math.floor((now.value - arrived) / 60_000))
  if (minutes < 60) return `${minutes} MIN`
  return `${Math.floor(minutes / 60)} H ${String(minutes % 60).padStart(2, '0')}`
})

// checked every second; the flaps only turn when the minute changes
let timer: ReturnType<typeof setInterval> | undefined
onMounted(() => (timer = setInterval(() => (now.value = Date.now()), 1000)))
onBeforeUnmount(() => clearInterval(timer))
</script>

<template>
  <button type="button" class="clock" :aria-pressed="waiting" @click="waiting = !waiting">
    <span class="clock__place">{{ waiting ? t('clock.wait') : place }}</span>
    <SplitFlap
      :segments="[{ text: waiting ? waited : time, amber: true }]"
      :animate="true"
      class="clock__flaps"
    />
    <span class="sr-only">{{ t('clock.hint') }}</span>
  </button>
</template>

<style scoped>
.clock {
  display: inline-flex;
  align-items: center;
  gap: var(--space-3);
  min-height: 44px;
  padding: 0;
  border: 0;
  background: transparent;
  font: inherit;
  letter-spacing: inherit;
  text-transform: inherit;
  cursor: pointer;
}

.clock__place {
  color: var(--letter-dim);
  font-size: 0.8125rem;
  font-weight: 700;
  letter-spacing: 0.18em;
  transition: color var(--dur-fast) var(--ease-out);
}

.clock:hover .clock__place {
  color: var(--letter);
}

.clock__flaps {
  --cell: 0.95rem;
}
</style>
