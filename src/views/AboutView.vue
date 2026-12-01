<script setup lang="ts">
import CertificateList from '@/components/about/CertificateList.vue'
import ContactLinks from '@/components/about/ContactLinks.vue'
import CvLinks from '@/components/about/CvLinks.vue'
import { career, COURSE_STATUS, education } from '@/data/career'
import { profile } from '@/data/profile'
import { formatRange } from '@/utils/date'

// newest first, like a CV
const jobs = career.filter((s) => !s.school).reverse()
</script>

<template>
  <h1 class="about__title">Trajetória</h1>
  <div class="about__intro">
    <p v-for="(paragraph, i) in profile.about" :key="i">{{ paragraph }}</p>
  </div>
  <CvLinks class="about__cv" />

  <section class="block" aria-labelledby="exp">
    <h2 id="exp" class="block__title">Experiência</h2>
    <ol class="entries">
      <li
        v-for="job in jobs"
        :key="job.from"
        class="entry"
        :class="{ 'is-current': job.current, 'is-off': job.offTech }"
      >
        <span class="entry__when label">{{ formatRange(job.from, job.to) }}</span>
        <div>
          <h3 class="entry__title">{{ job.title }}</h3>
          <p class="entry__place">
            {{ job.place }}<template v-if="job.offTech"> · fora de TI</template>
          </p>
          <p v-if="job.note" class="entry__note">{{ job.note }}</p>
        </div>
      </li>
    </ol>
  </section>

  <section class="block" aria-labelledby="edu">
    <h2 id="edu" class="block__title">Formação</h2>
    <ol class="entries">
      <li
        v-for="course in education"
        :key="course.title"
        class="entry"
        :class="{ 'is-current': course.status === 'cursando' }"
      >
        <span class="entry__when label">{{ course.period }}</span>
        <div>
          <h3 class="entry__title">{{ course.title }}</h3>
          <p class="entry__place">{{ course.school }} · {{ COURSE_STATUS[course.status] }}</p>
        </div>
      </li>
    </ol>
  </section>

  <section class="block" aria-labelledby="skills">
    <h2 id="skills" class="block__title">Competências</h2>
    <dl class="skills">
      <div v-for="group in profile.skills" :key="group.area">
        <dt class="label">{{ group.area }}</dt>
        <dd>{{ group.items.join(' · ') }}</dd>
      </div>
      <div>
        <dt class="label">Idiomas</dt>
        <dd>
          <template v-for="(lang, i) in profile.languages" :key="lang.name">
            <template v-if="i"> · </template>{{ lang.name }}
            <span class="skills__level">{{ lang.level }}</span>
          </template>
        </dd>
      </div>
    </dl>
  </section>

  <section class="block" aria-labelledby="certs">
    <h2 id="certs" class="block__title">Certificados</h2>
    <CertificateList />
  </section>

  <section id="contato" class="block" aria-labelledby="contact">
    <h2 id="contact" class="block__title">Contato</h2>
    <div>
      <p class="contact__text">
        Aberto a vagas de desenvolvimento e a projetos freelance. Escolha o canal que preferir.
      </p>
      <ContactLinks />
      <CvLinks class="contact__cv" />
      <p class="contact__place label">{{ profile.location }} · Brasil</p>
    </div>
  </section>
</template>

<style scoped>
.about__title {
  font-size: var(--text-display);
  font-weight: 700;
}

.about__intro {
  display: grid;
  gap: var(--space-4);
  max-width: 48rem;
  margin-top: var(--space-6);
  padding: var(--space-6) var(--space-7);
  background: var(--ash);
  font-size: var(--text-lg);
  line-height: 1.55;
}

.about__cv,
.contact__cv {
  margin-top: var(--space-5);
}

.block {
  display: grid;
  grid-template-columns: 10rem minmax(0, 1fr);
  gap: var(--space-5);
  margin-top: var(--space-8);
  padding-top: var(--space-5);
  border-top: 1px solid var(--rule);
  scroll-margin-top: var(--space-6);
}

.block__title {
  font-size: var(--text-lg);
  font-weight: 600;
  letter-spacing: 0.06em;
  color: var(--bone-muted);
}

.entries {
  display: grid;
  gap: var(--space-2);
  padding: 0;
  list-style: none;
}

.entry {
  position: relative;
  display: grid;
  grid-template-columns: 13.5rem minmax(0, 1fr);
  gap: var(--space-5);
  padding: var(--space-3) 0 var(--space-3) var(--space-5);
  border-left: 2px solid var(--bone-muted);
}

.entry.is-off {
  border-left-color: transparent;
}

/* same hatch as the off-tech band on the home rail */
.entry.is-off::before {
  content: '';
  position: absolute;
  inset: 0 auto 0 -2px;
  width: 5px;
  border-left: 1px solid var(--bone-faint);
  background: repeating-linear-gradient(135deg, rgb(133 129 122 / 0.6) 0 1px, transparent 1px 4px);
}

/* the current stage keeps the doubled sodium line */
.entry.is-current {
  border-left: 1px solid var(--em-sodium);
}

.entry.is-current::before {
  content: '';
  position: absolute;
  inset: 0 auto 0 2px;
  width: 1px;
  background: var(--em-sodium);
}

.entry__when {
  padding-top: 0.2em;
  white-space: nowrap;
}

.entry__title {
  font-size: var(--text-lg);
  line-height: 1.2;
}

.entry.is-off .entry__title {
  color: var(--bone-muted);
}

.entry__place {
  margin-top: var(--space-1);
  color: var(--bone-muted);
  font-size: var(--text-sm);
}

.entry__note {
  margin-top: var(--space-2);
}

.skills {
  display: grid;
  gap: var(--space-3);
  margin: 0;
}

.skills div {
  display: grid;
  grid-template-columns: 9rem minmax(0, 1fr);
  gap: var(--space-4);
}

.skills dt {
  font-family: var(--font-body);
  line-height: 1.6;
}

.skills dd {
  margin: 0;
}

.skills__level {
  color: var(--bone-muted);
  font-size: var(--text-sm);
}

.contact__text {
  margin-bottom: var(--space-5);
  font-size: var(--text-lg);
}

.contact__place {
  margin-top: var(--space-5);
}

@media (max-width: 760px) {
  .about__intro {
    padding: var(--space-5);
    font-size: var(--text-base);
  }

  .block,
  .entry,
  .skills div {
    grid-template-columns: 1fr;
    gap: var(--space-2);
  }

  .block {
    gap: var(--space-4);
  }
}
</style>
