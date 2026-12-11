<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { ANCHOR, filled } from '@/utils/journey'

const DOT = 18

const root = ref<HTMLElement>()
const rail = ref<HTMLElement>()
const ink = ref<HTMLElement>()
const armed = ref(false)

let undo: (() => void) | undefined
let gone = false
let lastScroll = -1

const stops = () => [...(root.value?.querySelectorAll<HTMLElement>('li') ?? [])]

function measure() {
  const all = stops()
  const last = all[all.length - 1]
  root.value?.style.setProperty('--tail', `${last ? last.offsetHeight - DOT : 0}px`)
  lastScroll = -1
}

function tick() {
  if (!rail.value || !ink.value || window.scrollY === lastScroll) return
  lastScroll = window.scrollY
  const line = window.innerHeight * ANCHOR
  const box = rail.value.getBoundingClientRect()
  ink.value.style.transform = `scaleY(${filled(box.top, box.height, line)})`
  for (const stop of stops()) {
    stop.dataset.passed = String(stop.getBoundingClientRect().top + DOT <= line)
  }
}

onMounted(async () => {
  measure()
  const resize = typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(measure)
  resize?.observe(document.body)
  undo = () => resize?.disconnect()
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? true) return

  const { gsap } = await import('gsap')
  if (gone) return
  tick()
  armed.value = true
  gsap.ticker.add(tick)
  undo = () => {
    resize?.disconnect()
    gsap.ticker.remove(tick)
  }
})

onBeforeUnmount(() => {
  gone = true
  undo?.()
})
</script>

<template>
  <div ref="root" class="log" :class="{ 'is-armed': armed }">
    <span ref="rail" class="log__rail" aria-hidden="true">
      <span ref="ink" class="log__ink" />
    </span>
    <slot />
  </div>
</template>

<style scoped>
.log {
  --lane: 44px;
  --rail: 3px;
  --tail: 0px;
  position: relative;
  padding-left: var(--lane);
}

.log__rail {
  position: absolute;
  top: 18px;
  bottom: var(--tail);
  left: calc(var(--lane) / 2 - var(--rail) / 2);
  width: var(--rail);
  background: repeating-linear-gradient(180deg, var(--ink-soft) 0 8px, transparent 8px 16px);
}

.log__ink {
  position: absolute;
  inset: 0;
  background: var(--amber);
  transform-origin: 50% 0;
}

:slotted(li) {
  position: relative;
}

:slotted(li)::before {
  content: '';
  position: absolute;
  top: calc(18px - 8px);
  left: calc(var(--lane) / -2 - 8px);
  z-index: 1;
  width: 16px;
  height: 16px;
  border: 3px solid var(--amber);
  border-radius: 50%;
  background: var(--amber);
  box-sizing: border-box;
  transition:
    background-color 300ms var(--ease-out),
    border-color 300ms var(--ease-out),
    scale 300ms var(--ease-out);
}

.is-armed :slotted(li) {
  transition:
    opacity 450ms var(--ease-out),
    translate 450ms var(--ease-out);
}

.is-armed :slotted(li[data-passed='false']) {
  opacity: 0.4;
  translate: 12px 0;
}

.is-armed :slotted(li[data-passed='false'])::before {
  border-color: var(--ink-soft);
  background: var(--board);
  scale: 0.8;
}

@media (max-width: 760px) {
  .log {
    --lane: 28px;
  }
}

@media print {
  .log {
    padding-left: 0;
  }

  .log__rail,
  :slotted(li)::before {
    display: none;
  }
}
</style>
