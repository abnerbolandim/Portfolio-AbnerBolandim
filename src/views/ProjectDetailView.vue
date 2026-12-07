<script setup lang="ts">
import { computed, onBeforeUnmount, ref } from 'vue'
import { RouterLink } from 'vue-router'
import SplitFlap from '@/components/board/SplitFlap.vue'
import DepartureBoard from '@/components/board/DepartureBoard.vue'
import ProjectScreen from '@/components/projects/ProjectScreen.vue'
import AlternativeFlights from '@/components/projects/AlternativeFlights.vue'
import XRayBag from '@/components/projects/XRayBag.vue'
import { useProjectsStore } from '@/stores/projects'
import { CATEGORY_LABELS, type Project } from '@/types/project'
import { t, tr } from '@/i18n'
import { projectRows } from '@/utils/board'
import { formatMonth, formatRange } from '@/utils/date'
import { SITE } from '@/utils/head'

const props = defineProps<{ slug: string }>()
const store = useProjectsStore()
const project = computed(() => store.getBySlug(props.slug))

const paragraphs = computed(() =>
  project.value ? tr(project.value, 'description').split(/\n\s*\n/) : [],
)

// "KodaPet · App" → "KodaPet"
// on a phone the flaps shrink so the longest word of the title still fits on one line
const fit = computed(() => {
  const words = project.value ? tr(project.value, 'title').split(/\s+/) : []
  const longest = Math.max(0, ...words.map((w) => w.length))
  return Math.max(11, Math.ceil(longest * 1.06))
})
const groupName = computed(() => project.value?.title.split(' · ')[0])
const siblings = computed(() => {
  const current = project.value
  if (!current?.group) return []
  return projectRows(store.projects.filter((p) => p.group === current.group && p !== current))
})

// list is newest first
const index = computed(() => store.projects.findIndex((p) => p.slug === props.slug))
const newer = computed<Project | undefined>(() => store.projects[index.value - 1])
const older = computed<Project | undefined>(() => store.projects[index.value + 1])

// phones open their own share sheet; computers copy the link, ready to paste in a post
const shared = ref(false)
let sharedTimer: ReturnType<typeof setTimeout> | undefined
onBeforeUnmount(() => clearTimeout(sharedTimer))

async function share() {
  const url = location.href
  const touch = window.matchMedia?.('(pointer: coarse)').matches
  if (touch && navigator.share) {
    try {
      await navigator.share({ title: document.title, url })
    } catch {
      // the visitor closed the share sheet
    }
    return
  }
  try {
    await navigator.clipboard.writeText(url)
  } catch {
    return
  }
  shared.value = true
  clearTimeout(sharedTimer)
  sharedTimer = setTimeout(() => (shared.value = false), 2400)
}

const bare = (url: string) => url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')

const statusTone = computed(() => {
  const status = project.value?.status
  return { amber: status === 'em-andamento', dim: status === 'planejado' }
})
</script>

<template>
  <article v-if="project" :key="project.slug" class="detail">
    <RouterLink to="/projetos" class="detail__back">{{ t('detail.back') }}</RouterLink>

    <!-- the gate screen: name on flaps, the departure facts in a strip below -->
    <header class="gate">
      <h1 class="gate__title" :style="{ '--fit': fit }">
        <SplitFlap :segments="[{ text: tr(project, 'title') }]" />
      </h1>
      <dl class="gate__strip">
        <div>
          <dt>{{ t('board.start') }}</dt>
          <dd>{{ formatMonth(project.startedAt) }}</dd>
        </div>
        <div>
          <dt>{{ t('board.platform') }}</dt>
          <dd>{{ CATEGORY_LABELS[project.category] }}</dd>
        </div>
        <div>
          <dt>{{ t('detail.type') }}</dt>
          <dd>{{ t(`context.${project.context}`) }}</dd>
        </div>
        <div>
          <dt>{{ t('board.status') }}</dt>
          <dd class="gate__status">
            <SplitFlap :segments="[{ text: t(`status.${project.status}`), ...statusTone }]" />
          </dd>
        </div>
      </dl>
    </header>

    <p class="detail__summary">{{ tr(project, 'summary') }}</p>

    <div class="detail__body">
      <div class="detail__plate">
        <ProjectScreen
          v-if="project.image"
          :image="project.image"
          :title="tr(project, 'title')"
          :alt="t('detail.screenshot', { name: tr(project, 'title') })"
        />
        <p v-for="(text, i) in paragraphs" :key="i">{{ text }}</p>
      </div>

      <aside class="info" :aria-label="t('detail.facts')">
        <dl class="info__facts">
          <div>
            <dt>{{ t('detail.period') }}</dt>
            <dd class="info__when">{{ formatRange(project.startedAt, project.endedAt) }}</dd>
          </div>
          <div v-if="project.collaborators?.length">
            <dt>{{ t('detail.madeWith') }}</dt>
            <dd>
              <template v-for="(person, i) in project.collaborators" :key="person.name">
                <template v-if="i">, </template>
                <a v-if="person.url" :href="person.url" target="_blank" rel="noopener">{{
                  person.name
                }}</a>
                <span v-else>{{ person.name }}</span>
              </template>
            </dd>
          </div>
          <div v-if="project.contribution !== undefined">
            <dt>{{ t('detail.share') }}</dt>
            <dd>
              {{ t('detail.shareValue', { n: project.contribution }) }}
              <span class="info__share" :style="{ '--share': `${project.contribution}%` }" />
            </dd>
          </div>
          <div>
            <dt>{{ t('detail.stack') }}</dt>
            <dd>
              <ul class="info__techs">
                <li v-for="tech in project.technologies" :key="tech">{{ tech }}</li>
              </ul>
            </dd>
          </div>
        </dl>

        <div class="info__links">
          <a
            v-if="project.demoUrl"
            :href="project.demoUrl"
            target="_blank"
            rel="noopener"
            class="sign sign--amber"
            >{{ t('detail.live') }}</a
          >
          <a
            v-if="project.repositoryUrl"
            :href="project.repositoryUrl"
            target="_blank"
            rel="noopener"
            class="sign"
            :class="{ 'sign--amber': !project.demoUrl }"
            >{{ t('detail.code') }}</a
          >
          <p v-else-if="project.privateRepo" class="info__private">
            {{ t('detail.private') }}
          </p>
          <button type="button" class="sign info__share" @click="share">
            {{ shared ? t('detail.linkCopied') + ' ✓' : t('detail.shareLink') }}
          </button>
          <p class="sr-only" aria-live="polite">{{ shared ? t('detail.linkCopied') : '' }}</p>
        </div>

        <!-- paper can't follow a button, so the addresses are written out -->
        <dl class="info__print">
          <div v-if="project.demoUrl">
            <dt>{{ t('detail.printLive') }}</dt>
            <dd>{{ bare(project.demoUrl) }}</dd>
          </div>
          <div v-if="project.repositoryUrl">
            <dt>{{ t('detail.printCode') }}</dt>
            <dd>{{ bare(project.repositoryUrl) }}</dd>
          </div>
          <div>
            <dt>{{ t('detail.printPage') }}</dt>
            <dd>{{ bare(`${SITE}/projetos/${project.slug}`) }}</dd>
          </div>
        </dl>
      </aside>
    </div>

    <XRayBag :technologies="project.technologies" />

    <section v-if="siblings.length" class="detail__group" aria-labelledby="group-title">
      <h2 id="group-title" class="detail__heading">
        {{ t('detail.alsoIn', { name: groupName ?? '' }) }}
      </h2>
      <DepartureBoard
        :rows="siblings"
        :columns="[t('board.start'), t('board.project'), t('board.platform'), t('board.status')]"
        labelledby="group-title"
      />
    </section>

    <nav class="detail__pager" :aria-label="t('detail.pager')">
      <RouterLink
        v-if="older"
        :to="{ name: 'project-detail', params: { slug: older.slug } }"
        class="pager"
      >
        <span class="pager__label">{{ t('detail.older') }}</span>
        <span class="pager__title">{{ tr(older, 'title') }}</span>
      </RouterLink>
      <RouterLink
        v-if="newer"
        :to="{ name: 'project-detail', params: { slug: newer.slug } }"
        class="pager pager--next"
      >
        <span class="pager__label">{{ t('detail.newer') }}</span>
        <span class="pager__title">{{ tr(newer, 'title') }}</span>
      </RouterLink>
    </nav>
  </article>

  <section v-else class="missing">
    <div class="gate">
      <h1 class="gate__title">
        <SplitFlap :segments="[{ text: t('detail.missing') }]" />
      </h1>
    </div>
    <p>{{ t('detail.missingText') }}</p>
    <RouterLink to="/projetos" class="sign sign--amber">{{ t('detail.seeAll') }}</RouterLink>
    <AlternativeFlights :typed="slug" />
  </section>
</template>

<style scoped>
.detail__back {
  display: inline-flex;
  align-items: center;
  gap: 0.6em;
  min-height: 44px;
  color: var(--ink);
  font-family: var(--font-board);
  font-size: 1.0625rem;
  font-weight: 700;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  text-decoration: none;
}

/* a small arrow plate pointing back to the board */
.detail__back::before {
  content: '';
  width: 0.7em;
  height: 0.7em;
  background: var(--ink);
  clip-path: polygon(100% 0, 0 50%, 100% 100%);
}

.detail__back:hover {
  text-decoration: underline;
  text-decoration-color: var(--amber);
  text-decoration-thickness: 3px;
  text-underline-offset: 0.35em;
}

.gate {
  margin-top: var(--space-4);
  background: var(--board);
  border: 6px solid var(--steel);
  box-shadow:
    inset 0 0 0 2px var(--hinge),
    0 24px 48px -24px rgb(22 23 26 / 0.55);
}

.gate__title {
  --cell: clamp(18px, calc((min(100vw, var(--max-width)) - 2 * var(--gutter) - 56px) / 22), 52px);
  padding: clamp(12px, 2vw, 24px);
}

.gate__strip {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  margin: 0;
  border-top: 2px solid var(--hinge);
  font-family: var(--font-board);
  text-transform: uppercase;
}

.gate__strip div {
  padding: var(--space-3) clamp(12px, 2vw, 24px);
}

.gate__strip div + div {
  border-left: 2px solid var(--hinge);
}

.gate__strip dt {
  color: var(--letter-dim);
  font-size: 0.8125rem;
  font-weight: 700;
  letter-spacing: 0.2em;
}

.gate__strip dd {
  margin: var(--space-1) 0 0;
  color: var(--letter);
  font-size: clamp(1.125rem, 1.8vw, 1.5rem);
  font-weight: 700;
  letter-spacing: 0.04em;
}

.gate__status {
  --cell: clamp(0.9rem, 1.4vw, 1.2rem);
}

.detail__summary {
  max-width: 44ch;
  margin-top: var(--space-6);
  color: var(--ink);
  font-size: clamp(1.25rem, 2vw, 1.625rem);
  font-weight: 500;
  line-height: 1.3;
}

.detail__body {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(16rem, 22rem);
  gap: var(--space-7);
  margin-top: var(--space-7);
  align-items: start;
}

.detail__plate {
  display: grid;
  gap: var(--space-4);
  color: var(--ink);
  font-size: 1.125rem;
  line-height: 1.6;
}

/* the info panel: a small black board with ruled rows */
.info {
  background: var(--board);
  color: var(--letter);
}

.info__facts {
  margin: 0;
}

.info__facts div {
  padding: var(--space-3) var(--space-4);
  border-bottom: 2px solid var(--hinge);
}

.info__facts dt {
  color: var(--letter-dim);
  font-family: var(--font-board);
  font-size: 0.8125rem;
  font-weight: 700;
  letter-spacing: 0.2em;
  text-transform: uppercase;
}

.info__facts dd {
  margin: var(--space-1) 0 0;
  font-family: var(--font-board);
  font-size: 1.25rem;
  font-weight: 700;
  letter-spacing: 0.03em;
}

/* dates read in capitals everywhere on the board, so here too */
.info__when {
  text-transform: uppercase;
}

.info__facts a {
  color: var(--amber);
  text-decoration-color: var(--amber);
  text-underline-offset: 0.25em;
}

/* share of the work as a row of lamps, lit up to the share */
.info__share {
  display: block;
  height: 8px;
  margin-top: var(--space-2);
  background:
    repeating-linear-gradient(
      to right,
      transparent 0 calc(10% - 3px),
      var(--board) calc(10% - 3px) 10%
    ),
    linear-gradient(to right, var(--amber) var(--share), var(--lamp-off) var(--share));
}

.info__techs {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-1);
  margin-top: var(--space-1);
  padding: 0;
  list-style: none;
}

.info__techs li {
  padding: 2px var(--space-2);
  background: var(--flap);
  font-size: 1rem;
  letter-spacing: 0.06em;
}

.info__links {
  display: grid;
  gap: var(--space-2);
  padding: var(--space-4);
}

.info__private {
  color: var(--letter-dim);
  font-size: 0.9375rem;
}

.info .sign {
  outline: 2px solid var(--steel);
  outline-offset: -2px;
}

.info__share {
  border: 0;
  cursor: pointer;
}

.info .sign--amber {
  background: var(--amber);
  color: var(--dark-ink);
  outline: 0;
}

.info .sign--amber:hover {
  background: var(--amber-hover);
}

.info .sign:focus-visible {
  outline: 3px solid var(--amber);
  outline-offset: 0;
  box-shadow: 0 0 0 6px var(--ink);
}

.detail__group {
  margin-top: var(--space-9);
}

.detail__heading {
  margin-bottom: var(--space-4);
  color: var(--ink);
  font-family: var(--font-board);
  font-size: clamp(2rem, 4vw, 3.25rem);
  font-weight: 800;
  line-height: 0.9;
}

.detail__pager {
  display: flex;
  justify-content: space-between;
  gap: var(--space-3);
  margin-top: var(--space-9);
}

.pager {
  display: grid;
  gap: var(--space-1);
  max-width: 48%;
  padding: var(--space-4) var(--space-5);
  background: var(--board);
  color: var(--letter);
  font-family: var(--font-board);
  text-transform: uppercase;
  text-decoration: none;
  transition: background-color var(--dur-fast) var(--ease-out);
}

.pager:hover {
  background: var(--steel-dark);
}

.pager__label {
  color: var(--amber);
  font-size: 0.875rem;
  font-weight: 700;
  letter-spacing: 0.2em;
}

.pager__title {
  font-size: clamp(1.125rem, 1.8vw, 1.5rem);
  font-weight: 700;
  letter-spacing: 0.03em;
}

.pager--next {
  margin-left: auto;
  text-align: right;
}

.missing {
  display: grid;
  gap: var(--space-5);
  justify-items: start;
  color: var(--ink);
  font-size: 1.125rem;
}

.missing .gate {
  margin-top: 0;
}

.info__print {
  display: none;
}

/* the printed page: the facts and the picture, black on white, addresses written out */
@media print {
  .detail__back,
  .info__links,
  .xray-block,
  .detail__group,
  .detail__pager {
    display: none;
  }

  .gate {
    border: 0;
    border-bottom: 1px solid var(--steel);
    box-shadow: none;
  }

  .gate__title {
    padding: 0;
    color: var(--ink);
    font-family: var(--font-board);
    font-size: 2.5rem;
    font-weight: 800;
    line-height: 1;
    text-transform: uppercase;
  }

  .gate__strip,
  .info__facts div {
    border-color: #ccc;
  }

  .gate__strip div {
    padding-inline: 0;
  }

  .detail__summary {
    max-width: none;
    margin-top: var(--space-4);
    font-size: 1.125rem;
  }

  .info__facts div {
    padding-inline: 0;
    break-inside: avoid;
  }

  .info__print {
    display: grid;
    gap: var(--space-1);
    margin: var(--space-3) 0 0;
    break-inside: avoid;
  }

  .info__print div {
    display: flex;
    gap: 0.5em;
  }

  .info__print dt {
    font-weight: 700;
  }

  .info__print dt::after {
    content: ':';
  }

  .info__print dd {
    margin: 0;
  }
}

@media (max-width: 860px) {
  .detail__body {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 600px) {
  .gate__title {
    --cell: calc((100vw - 2 * var(--gutter) - 36px) / var(--fit, 11));
  }

  .gate__strip {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .gate__strip div:nth-child(3) {
    border-left: 0;
  }

  .gate__strip div:nth-child(n + 3) {
    border-top: 2px solid var(--hinge);
  }

  .detail__pager {
    flex-direction: column;
  }

  .pager {
    max-width: none;
  }
}
</style>
