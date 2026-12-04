<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { flapClick } from '@/audio/flapSound'
import { t } from '@/i18n'
import { earn } from '@/utils/miles'
import { emptyAreas, foundThisVisit, hideout, markFound, pick, type Box } from '@/utils/lostBag'

const route = useRoute()
const spot = hideout()
const tag = ref<HTMLElement>()
const claimed = ref(false)
const found = ref(foundThisVisit())
const at = ref<{ left: number; top: number }>()

// it waits on its page until someone picks it up; the miles only count the first time
const waiting = computed(() => route.name === spot.page && !found.value)

const box = (el: Element): Box => {
  const r = el.getBoundingClientRect()
  return { top: r.top + scrollY, bottom: r.bottom + scrollY, left: r.left, right: r.right }
}

// it only lands on bare background: the page is measured as it is now, on this screen
function measure() {
  const main = document.querySelector('main')
  const header = document.querySelector('header')
  const footer = document.querySelector('footer')
  const page = main?.firstElementChild
  if (!waiting.value || !main || !header || !footer || !page) {
    at.value = undefined
    return
  }
  let blocks = [...page.children]
  if (blocks.length === 1) blocks = [...blocks[0]!.children]
  const style = getComputedStyle(main)
  const outer = box(main)
  const content = {
    ...outer,
    left: outer.left + parseFloat(style.paddingLeft),
    right: outer.right - parseFloat(style.paddingRight),
  }
  const bounds = {
    top: box(header).bottom,
    bottom: box(footer).top,
    left: 0,
    right: document.documentElement.clientWidth,
  }
  at.value = pick(emptyAreas(bounds, content, blocks.map(box)), spot.seed)
}

let settle: ReturnType<typeof setTimeout> | undefined
let resized: ResizeObserver | undefined
// the page fades in after a route change, so wait for it before measuring
function measureSoon(ms = 700) {
  clearTimeout(settle)
  settle = setTimeout(measure, ms)
}

watch(
  () => route.fullPath,
  () => {
    at.value = undefined
    measureSoon()
  },
)
onMounted(() => {
  measureSoon()
  // a new language or a wider window moves the blocks, so it finds its spot again
  if ('ResizeObserver' in window) {
    resized = new ResizeObserver(() => measureSoon(150))
    const main = document.querySelector('main')
    if (main) resized.observe(main)
  }
})
onBeforeUnmount(() => {
  clearTimeout(settle)
  resized?.disconnect()
})

const px = (n: number) => `${n}px`

// the tag opens under the bag, kept inside the screen
const tagAt = computed(() => {
  if (!at.value) return undefined
  const width = document.documentElement.clientWidth
  return {
    top: px(at.value.top + 52),
    left: px(Math.max(8, Math.min(at.value.left - 126, width - 308))),
  }
})

async function claim() {
  claimed.value = true
  found.value = true
  markFound()
  earn('lost')
  flapClick()
  await nextTick()
  tag.value?.focus()
}
</script>

<template>
  <button
    v-if="waiting && at"
    type="button"
    class="lost__bag"
    :style="{ top: px(at.top), left: px(at.left) }"
    :aria-label="t('lost.label')"
    @click="claim"
  >
    <svg viewBox="0 0 48 40" aria-hidden="true">
      <path d="M17 9 v-4 a2 2 0 0 1 2 -2 h10 a2 2 0 0 1 2 2 v4" fill="none" stroke-width="3" />
      <rect x="3" y="9" width="42" height="28" rx="4" class="lost__shell" />
      <path d="M14 9 v28 M34 9 v28" class="lost__strap" />
      <!-- the luggage tag hanging off the handle -->
      <path d="M31 5 l8 -3 l3 7 l-8 3 z" class="lost__label" />
    </svg>
  </button>

  <section
    v-if="claimed"
    ref="tag"
    class="tag"
    :style="tagAt"
    tabindex="-1"
    role="status"
    aria-labelledby="lost-title"
  >
    <p id="lost-title" class="tag__title">{{ t('lost.title') }}</p>
    <p class="tag__code">AB 404</p>
    <p>{{ t('lost.found') }}</p>
    <p>{{ t('lost.inside') }}</p>
    <p class="tag__note">{{ t('lost.note') }}</p>
    <div class="tag__actions">
      <RouterLink to="/sobre#contato" class="tag__talk" @click="claimed = false">{{
        t('lost.talk')
      }}</RouterLink>
      <button type="button" class="tag__close" @click="claimed = false">
        {{ t('lost.close') }}
      </button>
    </div>
  </section>
</template>

<style scoped>
/* placed in page coordinates, on a patch of bare background */
.lost__bag {
  position: absolute;
  z-index: 1;
  display: grid;
  place-items: center;
  width: 48px;
  height: 44px;
  padding: 2px;
  border: 0;
  background: none;
  cursor: pointer;
  rotate: -9deg;
  transform-origin: 50% 100%;
  /* every so often it shuffles, as if someone bumped it */
  animation: nudge 7s var(--ease-out) 3s infinite;
}

.lost__bag svg {
  width: 100%;
  height: 100%;
  overflow: visible;
  stroke: #5a4632;
}

.lost__shell {
  fill: #8b6b4a;
  stroke: #5a4632;
  stroke-width: 2;
}

.lost__strap {
  stroke: #5a4632;
  stroke-width: 3;
}

.lost__label {
  fill: #f1ecdf;
  stroke: #5a4632;
  stroke-width: 1.5;
}

@keyframes nudge {
  0%,
  88%,
  100% {
    transform: none;
  }
  91% {
    transform: rotate(-6deg);
  }
  94% {
    transform: rotate(5deg);
  }
  97% {
    transform: rotate(-2deg);
  }
}

@media (hover: hover) and (pointer: fine) {
  .lost__bag:hover {
    animation: none;
    transform: translateY(-3px);
  }
}

.lost__bag:focus-visible {
  outline: 3px solid var(--amber, #f5a623);
  outline-offset: 2px;
}

/* the lost & found tag: paper, a punched hole, a big claim code */
.tag {
  position: absolute;
  z-index: 5;
  display: grid;
  gap: var(--space-2);
  width: min(300px, calc(100vw - 16px));
  padding: var(--space-4) var(--space-4) var(--space-4) var(--space-6);
  border-radius: 6px 18px 18px 6px;
  background: #f1ecdf;
  box-shadow: 0 18px 40px -18px rgb(0 0 0 / 0.55);
  color: #3d4048;
  font-size: 0.9375rem;
  line-height: 1.45;
  animation: tag-in 220ms var(--ease-out);
}

.tag::before {
  content: '';
  position: absolute;
  top: 20px;
  left: 12px;
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: var(--steel, #3d4048);
}

.tag:focus {
  outline: none;
}

@keyframes tag-in {
  from {
    opacity: 0;
    transform: translateY(8px) scale(0.97);
  }
}

.tag__title,
.tag__code,
.tag__note {
  font-family: var(--font-board);
  text-transform: uppercase;
}

.tag__title {
  font-size: 0.8125rem;
  font-weight: 700;
  letter-spacing: 0.2em;
}

.tag__code {
  color: #c23b3b;
  font-size: 2rem;
  font-weight: 800;
  letter-spacing: 0.12em;
  line-height: 1;
}

.tag__note {
  font-size: 0.8125rem;
  font-weight: 700;
  letter-spacing: 0.08em;
}

.tag__actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-3);
  align-items: center;
}

.tag__talk,
.tag__close {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  font-family: var(--font-board);
  font-size: 0.875rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.tag__talk {
  color: #2c5aa0;
  text-decoration: underline;
  text-underline-offset: 0.3em;
}

.tag__close {
  padding: 0 var(--space-3);
  border: 0;
  background: none;
  box-shadow: inset 0 0 0 2px currentColor;
  color: inherit;
  cursor: pointer;
}

@media (prefers-reduced-motion: reduce) {
  .lost__bag {
    animation: none;
  }

  .tag {
    animation-name: tag-fade;
  }

  @keyframes tag-fade {
    from {
      opacity: 0;
    }
  }
}
</style>
