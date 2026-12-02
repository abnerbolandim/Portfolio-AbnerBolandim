<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import SplitFlap from './SplitFlap.vue'

const props = withDefaults(defineProps<{ timeZone?: string; place?: string }>(), {
  timeZone: 'America/Sao_Paulo',
  place: "Santa Bárbara d'Oeste",
})

const format = new Intl.DateTimeFormat('pt-BR', {
  hour: '2-digit',
  minute: '2-digit',
  timeZone: props.timeZone,
})

const time = ref(format.format(new Date()))
let timer: ReturnType<typeof setTimeout> | undefined

// wake up right on the minute, like the clock over a platform
function schedule() {
  const now = new Date()
  const wait = 60_000 - (now.getSeconds() * 1000 + now.getMilliseconds())
  timer = setTimeout(() => {
    time.value = format.format(new Date())
    schedule()
  }, wait)
}

onMounted(schedule)
onBeforeUnmount(() => clearTimeout(timer))
</script>

<template>
  <span class="clock">
    <span class="clock__place">{{ place }}</span>
    <SplitFlap :segments="[{ text: time, amber: true }]" :animate="true" class="clock__flaps" />
  </span>
</template>

<style scoped>
.clock {
  display: inline-flex;
  align-items: center;
  gap: var(--space-3);
}

.clock__place {
  color: var(--letter-dim);
  font-size: 0.8125rem;
  font-weight: 700;
  letter-spacing: 0.18em;
}

.clock__flaps {
  --cell: 0.95rem;
}
</style>
