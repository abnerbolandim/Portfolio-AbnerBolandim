<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { flapClick } from '@/audio/flapSound'
import { profile } from '@/data/profile'
import { projects } from '@/data/projects'
import { career } from '@/data/career'
import { certificates } from '@/data/certificates'
import { t, tr } from '@/i18n'
import { earn } from '@/utils/miles'
import { bagFor, bagSize } from '@/utils/skills'

// one bag per skill; the Portuguese name is the key that finds it in the rest of the site
const rows = computed(() =>
  tr(profile, 'skills').map((group, g) => ({
    area: group.area,
    bags: group.items.map((name, i) => {
      const key = profile.skills[g]!.items[i]!
      const bag = bagFor(key, { projects, career, certificates })
      return { key, name, bag, size: bagSize(bag) }
    }),
  })),
)

const open = ref<string>()
const opened = computed(() => rows.value.flatMap((r) => r.bags).find((b) => b.key === open.value))

function toggle(key: string) {
  open.value = open.value === key ? undefined : key
  if (!open.value) return
  flapClick()
  earn('bag')
}

// the bags ride in on the belt the first time it scrolls into view, then stay put
const root = ref<HTMLElement>()
const arrival = ref<'wait' | 'go' | 'done'>('done')
let observer: IntersectionObserver | undefined

onMounted(() => {
  if (typeof IntersectionObserver === 'undefined') return
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
  arrival.value = 'wait'
  observer = new IntersectionObserver(
    ([entry]) => {
      if (!entry?.isIntersecting) return
      arrival.value = 'go'
      observer?.disconnect()
    },
    { threshold: 0.25 },
  )
  observer.observe(root.value!)
})
onBeforeUnmount(() => observer?.disconnect())
</script>

<template>
  <div ref="root" class="belt" :data-arrival="arrival">
    <p class="belt__hint">{{ t('bag.hint') }}</p>

    <div v-for="(row, r) in rows" :key="row.area" class="belt__row">
      <p class="belt__area">{{ row.area }}</p>
      <div class="belt__track">
        <button
          v-for="(item, i) in row.bags"
          :key="item.key"
          type="button"
          class="bag"
          :class="[`is-tone-${r % 4}`, { 'is-open': open === item.key }]"
          :style="{ '--i': i }"
          :aria-expanded="open === item.key"
          :aria-controls="`bag-${r}`"
          @click="toggle(item.key)"
        >
          <span class="bag__name">{{ item.name }}</span>
          <span class="bag__count" :aria-label="t('bag.items', { n: item.size })">{{
            item.size
          }}</span>
        </button>
      </div>

      <!-- the open bag's contents, under its own row -->
      <div
        :id="`bag-${r}`"
        class="belt__open"
        :class="{ 'is-shown': row.bags.some((b) => b.key === open) }"
      >
        <div class="belt__open-inner">
          <section v-if="opened && row.bags.includes(opened)" class="contents" aria-live="polite">
            <h3 class="contents__title">{{ opened.name }}</h3>
            <p v-if="!opened.size" class="contents__empty">{{ t('bag.empty') }}</p>

            <div v-if="opened.bag.projects.length" class="contents__group">
              <h4>{{ t('bag.projects') }}</h4>
              <ul>
                <li v-for="p in opened.bag.projects" :key="p.slug">
                  <RouterLink :to="{ name: 'project-detail', params: { slug: p.slug } }">{{
                    tr(p, 'title')
                  }}</RouterLink>
                </li>
              </ul>
            </div>

            <div v-if="opened.bag.stages.length" class="contents__group">
              <h4>{{ t('bag.journey') }}</h4>
              <ul>
                <li v-for="s in opened.bag.stages" :key="s.from">
                  {{ tr(s, 'title') }} <span>· {{ s.place }}</span>
                </li>
              </ul>
            </div>

            <div v-if="opened.bag.certificates.length" class="contents__group">
              <h4>{{ t('bag.certificates') }}</h4>
              <ul>
                <li v-for="c in opened.bag.certificates" :key="c.title">
                  {{ c.title }} <span>· {{ c.issuer }}</span>
                </li>
              </ul>
            </div>

            <button type="button" class="contents__close" @click="open = undefined">
              {{ t('bag.close') }}
            </button>
          </section>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.belt {
  display: grid;
  gap: var(--space-4);
}

.belt__hint {
  color: var(--ink-soft);
  font-size: 1rem;
}

.belt__row {
  display: grid;
  grid-template-columns: 10rem minmax(0, 1fr);
  gap: var(--space-2) var(--space-4);
  align-items: center;
}

.belt__area {
  align-self: center;
  padding: var(--space-1) var(--space-3);
  background: var(--board);
  color: var(--letter);
  font-family: var(--font-board);
  font-size: 0.9375rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

/* the conveyor: a dark rubber belt with rollers showing through */
.belt__track {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  gap: var(--space-3);
  min-height: 72px;
  padding: 22px var(--space-3) var(--space-3);
  background:
    repeating-linear-gradient(90deg, var(--hinge) 0 3px, transparent 3px 34px) bottom / 100% 8px
      no-repeat,
    var(--board);
  border: 4px solid var(--steel);
  overflow: hidden;
}

/* a suitcase: hard shell, a handle on top, the skill on its tag */
.bag {
  --shell: #f5a623;
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  min-height: 44px;
  padding: var(--space-2) var(--space-3);
  border: 0;
  border-radius: 8px;
  background:
    linear-gradient(
      90deg,
      transparent 18%,
      rgb(0 0 0 / 0.12) 18% 20%,
      transparent 20% 80%,
      rgb(0 0 0 / 0.12) 80% 82%,
      transparent 82%
    ),
    var(--shell);
  box-shadow: inset 0 -4px 0 rgb(0 0 0 / 0.18);
  color: #16171a;
  font-family: var(--font-board);
  font-size: 1.0625rem;
  font-weight: 800;
  letter-spacing: 0.04em;
  cursor: pointer;
  transition: transform var(--dur-fast) var(--ease-out);
}

.bag::before {
  content: '';
  position: absolute;
  bottom: 100%;
  left: 50%;
  width: 26px;
  height: 10px;
  border: 3px solid var(--shell);
  border-bottom: 0;
  border-radius: 6px 6px 0 0;
  translate: -50% 0;
}

.is-tone-1 {
  --shell: #e0574a;
}

.is-tone-2 {
  --shell: #9aa0a8;
}

.is-tone-3 {
  --shell: #f2f0ea;
}

.bag__count {
  display: inline-grid;
  place-items: center;
  min-width: 1.5em;
  height: 1.5em;
  padding-inline: 0.3em;
  border-radius: 999px;
  background: #16171a;
  color: #f2f0ea;
  font-size: 0.8125rem;
}

@media (hover: hover) and (pointer: fine) {
  .bag:hover {
    transform: translateY(-3px);
  }
}

.bag:active {
  transform: scale(0.97);
}

.bag.is-open {
  outline: 3px solid var(--letter);
  outline-offset: 2px;
}

/* arrival: the belt runs and the bags slide in one after another, then everything stops */
.belt[data-arrival='wait'] .bag {
  opacity: 0;
}

.belt[data-arrival='go'] .bag {
  animation: ride-in 520ms var(--ease-out) both;
  animation-delay: calc(var(--i) * 70ms);
}

.belt[data-arrival='go'] .belt__track {
  animation: roll 900ms linear;
}

@keyframes ride-in {
  from {
    transform: translateX(-80px);
    opacity: 0;
  }
}

@keyframes roll {
  from {
    background-position:
      -102px 100%,
      0 0;
  }
}

/* the contents slide open under the row */
.belt__open {
  grid-column: 2;
  display: grid;
  grid-template-rows: 0fr;
  transition: grid-template-rows 220ms var(--ease-out);
}

.belt__open.is-shown {
  grid-template-rows: 1fr;
}

.belt__open-inner {
  min-height: 0;
  overflow: hidden;
}

.contents {
  display: grid;
  gap: var(--space-3);
  margin-bottom: var(--space-2);
  padding: var(--space-4) var(--space-5);
  background: var(--letter);
  border-left: 6px solid var(--amber);
  color: #16171a;
}

.contents__title {
  font-family: var(--font-board);
  font-size: 1.5rem;
  font-weight: 800;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}

.contents__empty {
  color: #464a50;
}

.contents__group h4 {
  color: #464a50;
  font-family: var(--font-board);
  font-size: 0.8125rem;
  font-weight: 700;
  letter-spacing: 0.2em;
  text-transform: uppercase;
}

.contents__group ul {
  display: grid;
  gap: 2px;
  margin: var(--space-1) 0 0;
  padding: 0;
  list-style: none;
  font-family: var(--font-board);
  font-size: 1.125rem;
  font-weight: 700;
}

.contents__group span {
  color: #464a50;
  font-weight: 500;
}

.contents__group a {
  color: #16171a;
  text-decoration: underline;
  text-decoration-color: var(--amber);
  text-decoration-thickness: 2px;
  text-underline-offset: 0.25em;
}

.contents__close {
  justify-self: start;
  min-height: 44px;
  padding: var(--space-1) var(--space-4);
  border: 0;
  background: #16171a;
  color: #f2f0ea;
  font-family: var(--font-board);
  font-size: 0.9375rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  cursor: pointer;
}

@media (max-width: 600px) {
  .belt__row {
    grid-template-columns: minmax(0, 1fr);
  }

  .belt__area {
    justify-self: start;
  }

  .belt__open {
    grid-column: 1;
  }
}

/* on paper the bags become a plain list, even ones that never rode in on screen */
@media print {
  .belt__hint,
  .belt__open,
  .bag__count,
  .bag::before {
    display: none;
  }

  .belt__row {
    break-inside: avoid;
  }

  .belt__area {
    padding: 0;
  }

  .belt__track {
    min-height: 0;
    padding: 0;
    gap: 0 0.4em;
    background: none;
    border: 0;
  }

  .belt .bag {
    min-height: 0;
    padding: 0;
    background: none;
    box-shadow: none;
    color: var(--ink);
    opacity: 1;
    animation: none;
  }

  .bag:not(:last-child)::after {
    content: ' ·';
  }
}

@media (prefers-reduced-motion: reduce) {
  .belt__open {
    transition: none;
  }
}
</style>
