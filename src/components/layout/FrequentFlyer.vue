<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { t, tr } from '@/i18n'
import { projects } from '@/data/projects'
import saved from '@/data/githubActivity.json'
import { FEATS, earn, earned } from '@/utils/miles'
import {
  FEAT_ROUTES,
  readVisit,
  saveVisit,
  today,
  trip,
  welcome,
  type Welcome,
} from '@/utils/frequent'

const news = ref<Welcome>()
const shown = ref(false)

// it waits for the page to settle, so it never competes with the first screen
const DELAY = 1500
let timer: ReturnType<typeof setTimeout> | undefined

onMounted(() => {
  const day = today()
  news.value = welcome(readVisit(), day, projects, saved)
  // this visit becomes the one the next is compared with
  saveVisit({ last: day, seen: projects.map((p) => p.slug) })
  if (!news.value) return
  timer = setTimeout(() => {
    shown.value = true
    earn('frequent')
  }, DELAY)
})
onBeforeUnmount(() => clearTimeout(timer))

// "2026-12-03" → "3 dez"
const sinceLabel = computed(() => {
  if (!news.value) return ''
  const [, month = 1, day = 1] = news.value.since.split('-').map(Number)
  return `${day} ${t('months').split(' ')[month - 1]}`
})

const close = () => (shown.value = false)

const mine = computed(() => trip(earned.value))

// the newest few by name; the rest wait on the projects page
const LISTED = 3
</script>

<template>
  <Transition name="frequent">
    <aside v-if="shown && news" class="frequent" role="status" :aria-label="t('frequent.label')">
      <div class="frequent__head">
        <p class="frequent__title">{{ t('frequent.title') }}</p>
        <button
          type="button"
          class="frequent__close"
          :aria-label="t('frequent.close')"
          @click="close"
        >
          ✕
        </button>
      </div>
      <p class="frequent__since">{{ t('frequent.since', { date: sinceLabel }) }}</p>

      <template v-if="news.fresh.length">
        <p>
          {{
            news.fresh.length === 1
              ? t('frequent.newOne')
              : t('frequent.newMany', { n: news.fresh.length })
          }}
        </p>
        <ul class="frequent__list">
          <li v-for="p in news.fresh.slice(0, LISTED)" :key="p.slug">
            <RouterLink :to="`/projetos/${p.slug}`" @click="close">{{ tr(p, 'title') }}</RouterLink>
          </li>
          <li v-if="news.fresh.length > LISTED">
            <RouterLink to="/projetos" @click="close">{{
              t('frequent.more', { n: news.fresh.length - LISTED })
            }}</RouterLink>
          </li>
        </ul>
      </template>
      <p v-if="news.contributions">
        {{
          news.contributions === 1
            ? t('frequent.commitsOne')
            : t('frequent.commitsMany', { n: news.contributions })
        }}
      </p>
      <p v-if="!news.fresh.length && !news.contributions">{{ t('frequent.quiet') }}</p>

      <!-- and the visitor's own trip: what they found and what is still out there -->
      <div class="frequent__trip">
        <p>{{ t('frequent.found', { n: mine.found, total: mine.total }) }}</p>
        <template v-if="mine.next.length">
          <p class="frequent__dim">{{ t('frequent.tryNext') }}</p>
          <ul class="frequent__list">
            <li v-for="feat in mine.next" :key="feat" class="frequent__next">
              <RouterLink v-if="FEAT_ROUTES[feat]" :to="FEAT_ROUTES[feat]" @click="close">{{
                t(`miles.feat.${feat}`)
              }}</RouterLink>
              <span v-else>{{ t(`miles.feat.${feat}`) }}</span>
              <span class="frequent__pts">+{{ FEATS[feat] }}</span>
            </li>
          </ul>
        </template>
        <p v-else class="frequent__dim">
          {{ mine.found < mine.total ? t('frequent.allFound') : t('frequent.everything') }}
        </p>
      </div>
    </aside>
  </Transition>
</template>

<style scoped>
/* a small board in the bottom-right corner; the miles toast keeps the left one */
.frequent {
  position: fixed;
  right: var(--space-4);
  bottom: var(--space-4);
  z-index: 24;
  display: grid;
  gap: var(--space-2);
  width: min(22rem, calc(100vw - 32px));
  padding: var(--space-4);
  background: var(--board);
  border: 4px solid var(--steel);
  box-shadow:
    inset 0 0 0 2px var(--hinge),
    0 16px 32px -16px rgb(22 23 26 / 0.6);
  color: var(--letter);
  font-family: var(--font-board);
  font-size: 1rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}

.frequent__head {
  display: flex;
  align-items: start;
  justify-content: space-between;
  gap: var(--space-3);
}

.frequent__title {
  color: var(--amber);
  font-size: 1.375rem;
  font-weight: 800;
  line-height: 1.05;
}

.frequent__since {
  color: var(--letter-dim);
  font-size: 0.875rem;
  letter-spacing: 0.14em;
}

.frequent__close {
  display: grid;
  place-items: center;
  flex: none;
  width: 44px;
  height: 44px;
  margin: -10px -10px 0 0;
  border: 0;
  background: transparent;
  color: var(--letter-dim);
  font-size: 1.125rem;
  cursor: pointer;
}

.frequent__close:hover {
  color: var(--letter);
}

.frequent__list {
  display: grid;
  padding: 0;
  list-style: none;
}

.frequent__trip {
  display: grid;
  gap: var(--space-2);
  padding-top: var(--space-3);
  border-top: 2px solid var(--hinge);
}

.frequent__dim {
  color: var(--letter-dim);
  font-size: 0.875rem;
  letter-spacing: 0.14em;
}

.frequent__next {
  display: flex;
  justify-content: space-between;
  gap: var(--space-3);
  padding-block: 2px;
}

.frequent__pts {
  color: var(--amber);
  font-variant-numeric: tabular-nums;
}

.frequent__list a {
  display: inline-block;
  padding-block: 6px;
  color: var(--letter);
  text-decoration-color: var(--amber);
  text-decoration-thickness: 2px;
  text-underline-offset: 0.25em;
}

/* on a phone the bottom belongs to the miles toast, so this one hangs from the top */
@media (max-width: 600px) {
  .frequent {
    top: var(--space-4);
    bottom: auto;
  }
}

.frequent-enter-active {
  transition:
    transform 220ms var(--ease-out),
    opacity 220ms var(--ease-out);
}

.frequent-leave-active {
  transition:
    transform 160ms var(--ease-out),
    opacity 160ms var(--ease-out);
}

.frequent-enter-from,
.frequent-leave-to {
  transform: translateY(12px);
  opacity: 0;
}

@media (max-width: 600px) {
  .frequent-enter-from,
  .frequent-leave-to {
    transform: translateY(-12px);
  }
}
</style>
