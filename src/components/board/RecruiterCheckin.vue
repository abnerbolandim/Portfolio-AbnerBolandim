<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { lang, t, tr } from '@/i18n'
import type { Messages } from '@/i18n/messages'
import { projects } from '@/data/projects'
import { career } from '@/data/career'
import { profile } from '@/data/profile'
import { earn } from '@/utils/miles'
import { formatRange } from '@/utils/date'
import { SITE } from '@/utils/head'
import {
  AREAS,
  MODES,
  TECHS,
  checkinLink,
  matchJobs,
  matchProjects,
  parseCheckin,
  type Area,
  type Mode,
  type Tech,
} from '@/utils/checkin'

// a link like ?checkin=fullstack-csharp-remoto arrives with the answers already in
const ready = parseCheckin(String(useRoute().query.checkin ?? ''))
const area = ref<Area | undefined>(ready.area)
const tech = ref<Tech | undefined>(ready.tech)
const mode = ref<Mode | undefined>(ready.mode)

const done = computed(() => !!(area.value && tech.value && mode.value))
const pass = ref<HTMLElement>()

// on a phone the pass prints below the questions, out of sight: bring it up once it's ready
watch(done, async (now) => {
  if (!now) return
  earn('checkin')
  await nextTick()
  const box = pass.value?.getBoundingClientRect()
  if (!box || box.top < window.innerHeight * 0.6) return
  const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  pass.value?.scrollIntoView?.({ block: 'start', behavior: reduce ? 'auto' : 'smooth' })
})

const label = (key: string) => t(key as keyof Messages)
const techName = computed(() => (tech.value ? label(`checkin.tech.${tech.value}`) : ''))
const jobs = computed(() => (tech.value ? matchJobs(tech.value, career) : []))
const picks = computed(() =>
  area.value && tech.value ? matchProjects(area.value, tech.value, projects) : [],
)
const cv = computed(() => profile.cv.find((c) => c.lang.startsWith(lang.value)) ?? profile.cv[0]!)

function again() {
  area.value = tech.value = mode.value = undefined
}

// the same pass as a link, to send along with an application
const copied = ref(false)
let copiedTimer: ReturnType<typeof setTimeout> | undefined
async function copyLink() {
  if (!area.value || !tech.value || !mode.value) return
  try {
    await navigator.clipboard.writeText(checkinLink(SITE, area.value, tech.value, mode.value))
  } catch {
    return // no clipboard access: nothing to confirm
  }
  copied.value = true
  clearTimeout(copiedTimer)
  copiedTimer = setTimeout(() => (copied.value = false), 2400)
}
onBeforeUnmount(() => clearTimeout(copiedTimer))

const questions = [
  { name: 'area', legend: 'checkin.area', options: AREAS, model: area },
  { name: 'tech', legend: 'checkin.tech', options: TECHS, model: tech },
  { name: 'mode', legend: 'checkin.mode', options: MODES, model: mode },
] as const
</script>

<template>
  <div class="checkin">
    <form class="checkin__questions" @submit.prevent>
      <fieldset v-for="q in questions" :key="q.name" class="checkin__question">
        <legend>{{ label(q.legend) }}</legend>
        <div class="checkin__options">
          <label v-for="option in q.options" :key="option" class="checkin__option">
            <input
              v-model="q.model.value"
              type="radio"
              class="sr-only"
              :name="`checkin-${q.name}`"
              :value="option"
            />
            <span>{{ label(`checkin.${q.name}.${option}`) }}</span>
          </label>
        </div>
      </fieldset>
    </form>

    <!-- the pass prints as soon as the third answer is in -->
    <div id="checkin-pass" ref="pass" class="checkin__pass" aria-live="polite">
      <p v-if="!done" class="checkin__waiting">{{ t('checkin.waiting') }}</p>
      <template v-else>
        <p class="checkin__ready">
          {{ t('checkin.ready') }}:
          <strong
            >{{ label(`checkin.area.${area}`) }} · {{ techName }} ·
            {{ label(`checkin.mode.${mode}`) }}</strong
          >
        </p>

        <h3 class="checkin__heading">{{ t('checkin.jobs', { tech: techName }) }}</h3>
        <ul v-if="jobs.length" class="checkin__list">
          <li v-for="job in jobs" :key="job.from">
            <strong>{{ tr(job, 'title') }}</strong> · {{ job.place.split(',')[0] }}
            <span class="checkin__when">{{ formatRange(job.from, job.to) }}</span>
          </li>
        </ul>
        <p v-else class="checkin__note">{{ t('checkin.noJobs', { tech: techName }) }}</p>

        <h3 class="checkin__heading">{{ t('checkin.projects') }}</h3>
        <ul v-if="picks.length" class="checkin__list">
          <li v-for="p in picks" :key="p.slug">
            <RouterLink :to="`/projetos/${p.slug}`">{{ tr(p, 'title') }}</RouterLink>
            <span class="checkin__when">{{ p.technologies.slice(0, 3).join(' · ') }}</span>
          </li>
        </ul>
        <p v-else class="checkin__note">{{ t('checkin.noProjects', { tech: techName }) }}</p>

        <p class="checkin__fact">{{ label(`checkin.modeYes.${mode}`) }} {{ t('checkin.level') }}</p>

        <div class="checkin__actions">
          <RouterLink to="/sobre#contato" class="sign sign--amber">{{
            t('checkin.talk')
          }}</RouterLink>
          <a
            :href="cv.href"
            :hreflang="cv.lang"
            target="_blank"
            rel="noopener"
            class="sign"
            @click="earn('cv')"
            >{{ t('checkin.cv') }}</a
          >
          <button type="button" class="checkin__plain checkin__copy" @click="copyLink">
            {{ copied ? t('checkin.copied') : t('checkin.copy') }}
          </button>
          <button type="button" class="checkin__plain checkin__again" @click="again">
            {{ t('checkin.again') }}
          </button>
        </div>
      </template>
    </div>
  </div>
</template>

<style scoped>
/* the questions on the left, the pass on the right; one column on phones */
.checkin {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: var(--space-6);
  align-items: start;
}

.checkin__questions {
  display: grid;
  gap: var(--space-5);
}

.checkin__question {
  margin: 0;
  padding: 0;
  border: 0;
  min-width: 0;
}

.checkin__question legend {
  margin-bottom: var(--space-2);
  color: var(--ink);
  font-family: var(--font-board);
  font-size: 1.125rem;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.checkin__options {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
}

/* each answer is a small black sign with a lamp, like the project filters */
.checkin__option span {
  display: inline-flex;
  align-items: center;
  gap: 0.6em;
  min-height: 44px;
  padding: var(--space-2) var(--space-4);
  background: var(--board);
  color: var(--letter-dim);
  font-family: var(--font-board);
  font-size: 1rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  cursor: pointer;
  transition:
    color var(--dur-fast) var(--ease-out),
    background-color var(--dur-fast) var(--ease-out);
}

.checkin__option span::before {
  content: '';
  width: 9px;
  height: 9px;
  border-radius: 50%;
  background: var(--lamp-off);
  transition: background-color var(--dur-fast) var(--ease-out);
}

@media (hover: hover) and (pointer: fine) {
  .checkin__option span:hover {
    color: var(--letter);
    background: var(--board-hover);
  }
}

.checkin__option input:checked + span {
  color: var(--letter);
}

.checkin__option input:checked + span::before {
  background: var(--amber);
}

.checkin__option input:focus-visible + span {
  outline: 3px solid var(--amber);
  outline-offset: 2px;
}

/* the pass: a board plate that fills in once the answers are in */
.checkin__pass {
  display: grid;
  gap: var(--space-3);
  min-height: 100%;
  padding: var(--space-5);
  background: var(--board);
  border: 6px solid var(--steel);
  box-shadow: inset 0 0 0 2px var(--hinge);
  color: var(--letter);
  /* a shared link lands here; side by side, the section title stays in view above */
  scroll-margin-top: 8rem;
}

.checkin__waiting {
  align-self: center;
  color: var(--letter-dim);
  font-family: var(--font-board);
  font-size: 1.125rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.checkin__ready {
  font-family: var(--font-board);
  font-size: 1rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--letter-dim);
}

.checkin__ready strong {
  display: block;
  color: var(--amber);
  font-size: 1.5rem;
  letter-spacing: 0.06em;
  line-height: 1.1;
}

.checkin__heading {
  margin-top: var(--space-2);
  color: var(--letter-dim);
  font-family: var(--font-board);
  font-size: 0.875rem;
  font-weight: 700;
  letter-spacing: 0.2em;
  text-transform: uppercase;
}

.checkin__list {
  display: grid;
  gap: var(--space-1);
  padding: 0;
  list-style: none;
  font-family: var(--font-board);
  font-size: 1.125rem;
  font-weight: 700;
}

.checkin__list a {
  display: inline-block;
  padding-block: 4px;
  color: var(--letter);
  text-decoration-color: var(--amber);
  text-decoration-thickness: 2px;
  text-underline-offset: 0.25em;
}

.checkin__when {
  display: block;
  color: var(--letter-dim);
  font-size: 0.875rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.checkin__note,
.checkin__fact {
  color: var(--letter);
  font-size: 1rem;
}

.checkin__fact {
  margin-top: var(--space-2);
  padding-top: var(--space-3);
  border-top: 2px solid var(--hinge);
}

.checkin__actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2);
  margin-top: var(--space-2);
}

.checkin__plain {
  min-height: 44px;
  padding: 0 var(--space-2);
  border: 0;
  background: transparent;
  color: var(--letter-dim);
  font-family: var(--font-board);
  font-size: 0.9375rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  text-decoration: underline;
  text-underline-offset: 0.3em;
  cursor: pointer;
}

.checkin__plain:hover {
  color: var(--letter);
}

@media (max-width: 860px) {
  .checkin {
    grid-template-columns: minmax(0, 1fr);
  }

  .checkin__pass {
    scroll-margin-top: var(--space-4);
  }
}

/* the pass is for the screen; paper gets the CV instead */
@media print {
  .checkin {
    display: none;
  }
}
</style>
