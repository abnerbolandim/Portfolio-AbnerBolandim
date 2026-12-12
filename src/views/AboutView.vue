<script setup lang="ts">
import CertificateList from '@/components/about/CertificateList.vue'
import BoardingPass from '@/components/about/BoardingPass.vue'
import SeatMap from '@/components/about/SeatMap.vue'
import GateSign from '@/components/about/GateSign.vue'
import CvLinks from '@/components/about/CvLinks.vue'
import BaggageBelt from '@/components/about/BaggageBelt.vue'
import RouteStrip from '@/components/about/RouteStrip.vue'
import FlightLog from '@/components/about/FlightLog.vue'
import AfterPaint from '@/components/layout/AfterPaint.vue'
import SplitFlap from '@/components/board/SplitFlap.vue'
import DepartureBoard from '@/components/board/DepartureBoard.vue'
import { career, education } from '@/data/career'
import { legs, progress } from '@/data/trail'
import { trailRows } from '@/utils/board'
import { t, tr } from '@/i18n'
import { profile } from '@/data/profile'
import { formatRange } from '@/utils/date'
import { SITE } from '@/utils/head'
import type { Seat } from '@/utils/seats'
import { computed, defineAsyncComponent, ref } from 'vue'

const RouteMap = defineAsyncComponent(() => import('@/components/about/RouteMap.vue'))

const seat = ref<Seat>()
const trail = computed(() => trailRows(legs, progress))
const jobs = career.filter((s) => !s.school).reverse()

const bare = (href: string) => href.replace(/^(mailto:|https:\/\/(www\.)?)/, '')
const printed = [
  ...profile.contacts.map((c) => ({ label: c.label, text: bare(c.href) })),
  { label: 'Portfolio', text: bare(SITE) },
]
</script>

<template>
  <h1 class="about__title">{{ t('about.title') }}</h1>
  <p class="about__route board-plate">
    <SplitFlap
      :segments="[
        { text: t('about.brazil') },
        { text: '· Portugal' },
        { text: '·' },
        { text: t('about.brazil'), amber: true },
      ]"
    />
  </p>
  <div class="about__intro">
    <p v-for="(paragraph, i) in tr(profile, 'about')" :key="i">{{ paragraph }}</p>
  </div>
  <CvLinks class="about__cv" />
  <RouteStrip class="about__trip" />

  <AfterPaint>
    <section class="block" aria-labelledby="routes">
      <h2 id="routes" class="block__title">{{ t('map.title') }}</h2>
      <RouteMap />
    </section>
  </AfterPaint>

  <AfterPaint>
    <section class="block" aria-labelledby="exp">
      <h2 id="exp" class="block__title">{{ t('about.experience') }}</h2>
      <FlightLog>
        <ol class="entries">
          <li
            v-for="job in jobs"
            :key="job.from"
            class="entry"
            :class="{ 'is-current': job.current, 'is-off': job.offTech }"
          >
            <span class="entry__when">{{ formatRange(job.from, job.to) }}</span>
            <div>
              <h3 class="entry__title">{{ tr(job, 'title') }}</h3>
              <p class="entry__place">
                {{ job.place }}<template v-if="job.offTech"> · {{ t('about.offTech') }}</template>
              </p>
              <p v-if="job.note" class="entry__note">{{ tr(job, 'note') }}</p>
            </div>
          </li>
        </ol>
      </FlightLog>
    </section>
  </AfterPaint>

  <AfterPaint>
    <section class="block" aria-labelledby="edu">
      <h2 id="edu" class="block__title">{{ t('about.education') }}</h2>
      <FlightLog>
        <ol class="entries">
          <li
            v-for="course in education"
            :key="course.title"
            class="entry"
            :class="{ 'is-current': course.status === 'cursando' }"
          >
            <span class="entry__when">{{ tr(course, 'period') }}</span>
            <div>
              <h3 class="entry__title">{{ tr(course, 'title') }}</h3>
              <p class="entry__place">{{ course.school }} · {{ t(`course.${course.status}`) }}</p>
            </div>
          </li>
        </ol>
      </FlightLog>
    </section>
  </AfterPaint>

  <AfterPaint>
    <section id="rota-salesforce" class="block" aria-labelledby="trail">
      <h2 id="trail" class="block__title">{{ t('trail.title') }}</h2>
      <div class="trail">
        <p class="trail__intro">{{ t('trail.intro') }}</p>
        <DepartureBoard
          :rows="trail"
          :columns="[t('trail.when'), t('trail.leg'), t('trail.track'), t('board.status')]"
          labelledby="trail"
        />
      </div>
    </section>
  </AfterPaint>

  <AfterPaint>
    <section class="block" aria-labelledby="skills">
      <h2 id="skills" class="block__title">{{ t('about.skills') }}</h2>
      <div class="skills-block">
        <BaggageBelt />
        <dl class="skills">
          <div>
            <dt>{{ t('about.languages') }}</dt>
            <dd>
              <template v-for="(lang, i) in tr(profile, 'languages')" :key="lang.name">
                <template v-if="i"> · </template>{{ lang.name }}
                <span class="skills__level">{{ lang.level }}</span>
              </template>
            </dd>
          </div>
        </dl>
      </div>
    </section>
  </AfterPaint>

  <AfterPaint>
    <section class="block" aria-labelledby="certs">
      <h2 id="certs" class="block__title">{{ t('about.certificates') }}</h2>
      <CertificateList />
    </section>
  </AfterPaint>

  <AfterPaint>
    <section id="contato" class="block" aria-labelledby="contact">
      <h2 id="contact" class="block__title">{{ t('about.contact') }}</h2>
      <div>
        <GateSign :seat="seat" />
        <p class="contact__text">
          {{ t('about.contactText') }}
        </p>
        <SeatMap v-model="seat" />
        <BoardingPass :seat="seat" />
        <ul class="contact__print">
          <li v-for="c in printed" :key="c.label">
            <strong>{{ c.label }}</strong> {{ c.text }}
          </li>
        </ul>
      </div>
    </section>
  </AfterPaint>
</template>

<style scoped>
.about__title {
  color: var(--ink);
  font-family: var(--font-board);
  font-size: clamp(3.5rem, 9vw, 6rem);
  font-weight: 800;
  line-height: 0.88;
}

.about__route {
  --cell: clamp(16px, 3vw, 36px);
  max-width: none;
  margin-top: var(--space-6);
}

.about__intro {
  display: grid;
  gap: var(--space-4);
  max-width: 46rem;
  margin-top: var(--space-6);
  color: var(--ink);
  font-size: clamp(1.125rem, 1.6vw, 1.3125rem);
  line-height: 1.55;
}

.about__cv {
  margin-top: var(--space-6);
}

.about__trip {
  margin-top: var(--space-7);
}

.block {
  display: grid;
  grid-template-columns: 12.5rem minmax(0, 1fr);
  gap: var(--space-5);
  margin-top: var(--space-9);
  padding-top: var(--space-5);
  border-top: 4px solid var(--steel);
  scroll-margin-top: var(--space-9);
}

.block__title {
  color: var(--ink);
  font-family: var(--font-board);
  font-size: clamp(1.625rem, 2.2vw, 2rem);
  font-weight: 800;
  line-height: 0.95;
}

.entries {
  display: grid;
  gap: var(--space-5);
  padding: 0;
  list-style: none;
}

.entry {
  display: grid;
  grid-template-columns: 13rem minmax(0, 1fr);
  gap: var(--space-5);
  align-items: start;
}

.entry__when {
  padding: var(--space-2) var(--space-3);
  background: var(--board);
  color: var(--letter);
  font-family: var(--font-board);
  font-size: 1.0625rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

.entry.is-current .entry__when {
  background: var(--amber);
  color: var(--dark-ink);
}

.entry__title {
  color: var(--ink);
  font-family: var(--font-board);
  font-size: clamp(1.375rem, 2vw, 1.75rem);
  font-weight: 800;
  line-height: 1.05;
}

.entry.is-off .entry__title {
  color: var(--ink-soft);
}

.entry__place {
  margin-top: var(--space-1);
  color: var(--ink-soft);
  font-family: var(--font-board);
  font-size: 1.0625rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}

.entry__note {
  margin-top: var(--space-2);
  color: var(--ink);
}

.trail {
  display: grid;
  gap: var(--space-4);
  min-width: 0;
}

.trail__intro {
  max-width: 46rem;
  color: var(--ink-soft);
  font-size: 1.125rem;
}

.skills-block {
  display: grid;
  gap: var(--space-5);
  min-width: 0;
}

.skills {
  display: grid;
  gap: var(--space-3);
  margin: 0;
}

.skills div {
  display: grid;
  grid-template-columns: 10rem minmax(0, 1fr);
  gap: var(--space-4);
  align-items: baseline;
}

.skills dt {
  padding: var(--space-1) var(--space-3);
  background: var(--board);
  color: var(--letter);
  font-family: var(--font-board);
  font-size: 0.9375rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

.skills dd {
  margin: 0;
  color: var(--ink);
  font-family: var(--font-board);
  font-size: 1.3125rem;
  font-weight: 700;
  letter-spacing: 0.02em;
}

.skills__level {
  color: var(--ink-soft);
  font-size: 1rem;
  font-weight: 500;
}

.contact__text {
  margin-bottom: var(--space-5);
  color: var(--ink);
  font-size: clamp(1.25rem, 2vw, 1.625rem);
  font-weight: 500;
  line-height: 1.3;
}

.contact__print {
  display: none;
}

@media print {
  .about__title {
    font-size: 2.5rem;
  }

  .about__route,
  .about__cv,
  .about__trip,
  .gate,
  .cabin,
  .pass-wrap {
    display: none;
  }

  .about__intro {
    max-width: none;
    margin-top: var(--space-4);
    font-size: 1rem;
  }

  .block {
    margin-top: var(--space-6);
    padding-top: var(--space-3);
    border-top-width: 1px;
  }

  .block__title {
    break-after: avoid;
  }

  .entry {
    break-inside: avoid;
  }

  .entry__when,
  .entry.is-current .entry__when,
  .skills dt {
    padding: 0;
    background: none;
    color: var(--ink);
  }

  .entry__title {
    font-size: 1.25rem;
  }

  .contact__text {
    margin-bottom: var(--space-3);
    font-size: 1rem;
  }

  .contact__print {
    display: grid;
    gap: var(--space-1);
    padding: 0;
    list-style: none;
  }
}

@media (max-width: 760px) {
  .about__route {
    --cell: calc((100vw - 2 * var(--gutter) - 48px) / 10.5);
  }

  .block,
  .entry,
  .skills div {
    grid-template-columns: 1fr;
    gap: var(--space-2);
  }

  .block {
    gap: var(--space-4);
    margin-top: var(--space-8);
  }

  .entry__when {
    justify-self: start;
  }

  .skills dt {
    justify-self: start;
  }
}
</style>
