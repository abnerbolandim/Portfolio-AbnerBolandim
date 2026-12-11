<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { profile } from '@/data/profile'
import { career } from '@/data/career'
import { useProjectsStore } from '@/stores/projects'
import { formatRange } from '@/utils/date'
import { quickOpen } from '@/utils/quick'
import { lang, t, tr } from '@/i18n'

// the recruiter fast lane: the whole portfolio in one screen, no airport to walk through
const dialog = ref<HTMLDialogElement>()
const store = useProjectsStore()

const skills = computed(() => (lang.value === 'en' ? profile.en.skills : profile.skills))
// back-end and front-end are the stack; infra and tools stay on the full page
const stack = computed(() => skills.value.slice(0, 2).flatMap((group) => group.items))

// tech work only, newest first; the school in progress comes separately
const jobs = computed(() =>
  career.filter((stage) => !stage.school && !stage.offTech).reverse(),
)
const studying = computed(() => career.find((stage) => stage.school && stage.current))

const email = profile.contacts.find((c) => c.href.startsWith('mailto:'))!
const others = profile.contacts.filter((c) => c !== email)

const close = () => dialog.value?.close()
// closing unmounts it, so the next opening starts fresh
const closed = () => (quickOpen.value = false)

onMounted(() => dialog.value?.showModal())
</script>

<template>
  <dialog
    ref="dialog"
    class="quick"
    aria-labelledby="quick-title"
    @click.self="close"
    @close="closed"
  >
    <div class="quick__body">
      <header class="quick__head">
        <p class="quick__kicker">{{ t('quick.kicker') }}</p>
        <!-- focus starts on the name, so a phone opens at the top and a reader hears it first -->
        <h2 id="quick-title" class="quick__name" tabindex="-1" autofocus>{{ profile.name }}</h2>
        <p class="quick__role">{{ t('quick.role') }}</p>
        <p class="quick__line">{{ tr(profile, 'headline') }}</p>
      </header>

      <dl class="quick__facts">
        <div>
          <dt>{{ t('quick.available') }}</dt>
          <dd>{{ t('quick.availableText') }}</dd>
        </div>
        <div>
          <dt>{{ t('quick.stack') }}</dt>
          <dd>{{ stack.join(' · ') }}</dd>
        </div>
        <div>
          <dt>{{ t('quick.work') }}</dt>
          <dd>
            <ul class="quick__list">
              <li v-for="job in jobs" :key="job.from">
                <strong>{{ tr(job, 'title') }}</strong> · {{ job.place }}
                <span class="quick__when">{{ formatRange(job.from, job.to) }}</span>
              </li>
            </ul>
          </dd>
        </div>
        <div v-if="studying">
          <dt>{{ t('quick.study') }}</dt>
          <dd>
            <strong>{{ tr(studying, 'title') }}</strong> · {{ studying.place }}
            <span class="quick__when">{{ formatRange(studying.from, studying.to) }}</span>
          </dd>
        </div>
        <div>
          <dt>{{ t('quick.projects') }}</dt>
          <dd>
            <ul class="quick__list">
              <li v-for="project in store.featuredProjects" :key="project.slug">
                <RouterLink :to="`/projetos/${project.slug}`" class="quick__link" @click="close">
                  {{ tr(project, 'title') }}
                </RouterLink>
                — {{ tr(project, 'summary') }}
              </li>
            </ul>
          </dd>
        </div>
      </dl>

      <div class="quick__actions">
        <a :href="email.href" class="sign sign--amber">{{ t('quick.email') }}</a>
        <a
          v-for="file in profile.cv"
          :key="file.href"
          :href="file.href"
          :hreflang="file.lang"
          target="_blank"
          rel="noopener"
          class="sign"
          >{{ t('pass.cv') }} {{ file.lang === 'en' ? 'EN' : 'PT' }}</a
        >
        <a
          v-for="link in others"
          :key="link.href"
          :href="link.href"
          target="_blank"
          rel="noopener"
          class="sign"
          >{{ link.label }}</a
        >
      </div>

      <p class="quick__foot">
        <span>{{ email.text }}</span>
        <button type="button" class="quick__close" @click="close">{{ t('quick.close') }}</button>
      </p>
    </div>
  </dialog>
</template>

<style scoped>
.quick {
  width: min(44rem, calc(100% - 32px));
  max-height: calc(100dvh - 32px);
  margin: auto;
  padding: 0;
  border: 6px solid var(--steel);
  background: var(--board);
  color: var(--letter);
  box-shadow: 0 30px 60px -20px rgb(0 0 0 / 0.6);
}

.quick::backdrop {
  background: rgb(22 23 26 / 0.6);
}

.quick[open] {
  animation: quick-in 200ms var(--ease-out);
}

@keyframes quick-in {
  from {
    opacity: 0;
    transform: translateY(12px);
  }
}

.quick__body {
  display: grid;
  gap: var(--space-5);
  padding: var(--space-6);
}

.quick__kicker {
  color: var(--amber);
  font-family: var(--font-board);
  font-size: 0.875rem;
  font-weight: 700;
  letter-spacing: 0.16em;
  text-transform: uppercase;
}

.quick__name {
  margin-top: var(--space-1);
  color: var(--letter);
  font-size: clamp(2rem, 6vw, 2.75rem);
  line-height: 1;
}

.quick__role {
  margin-top: var(--space-2);
  color: var(--amber);
  font-family: var(--font-board);
  font-size: 1.125rem;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}

.quick__line {
  margin-top: var(--space-2);
  color: var(--letter-dim);
}

.quick__facts {
  display: grid;
  gap: var(--space-4);
  margin: 0;
}

.quick__facts > div {
  display: grid;
  grid-template-columns: 9rem minmax(0, 1fr);
  gap: var(--space-4);
  padding-top: var(--space-4);
  border-top: 1px solid rgb(242 240 234 / 0.12);
}

.quick__facts dt {
  color: var(--letter-dim);
  font-family: var(--font-board);
  font-size: 0.875rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

.quick__facts dd {
  margin: 0;
}

.quick__list {
  display: grid;
  gap: var(--space-2);
  margin: 0;
  padding: 0;
  list-style: none;
}

.quick__when {
  display: block;
  color: var(--letter-dim);
  font-size: 0.875rem;
}

.quick__link {
  color: var(--amber);
  font-weight: 700;
  text-underline-offset: 0.2em;
}

.quick__actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
}

/* black signs on a black board need their steel edge */
.quick__actions .sign:not(.sign--amber) {
  box-shadow: inset 0 0 0 2px var(--steel);
}

.quick__name:focus {
  outline: none;
}

.quick__foot {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-3);
  max-width: none;
  color: var(--letter-dim);
  font-size: 0.875rem;
  overflow-wrap: anywhere;
}

.quick__close {
  min-height: 44px;
  padding: 0 var(--space-4);
  border: 2px solid var(--steel);
  background: transparent;
  color: var(--letter);
  font-family: var(--font-board);
  font-size: 0.9375rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  cursor: pointer;
}

/* phones: each label sits above its answer */
@media (max-width: 600px) {
  .quick__body {
    padding: var(--space-5) var(--space-4);
  }

  .quick__facts > div {
    grid-template-columns: minmax(0, 1fr);
    gap: var(--space-1);
  }
}

@media (prefers-reduced-motion: reduce) {
  .quick[open] {
    animation: none;
  }
}

/* the close button has no use on paper */
@media print {
  .quick::backdrop,
  .quick__close {
    display: none;
  }
}
</style>
