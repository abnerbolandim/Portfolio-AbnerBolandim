<script setup lang="ts">
import CertificateList from '@/components/about/CertificateList.vue'
import { profile } from '@/data/profile'
</script>

<template>
  <section class="about">
    <h1 class="section-title">Sobre mim</h1>
    <p v-for="(paragraph, i) in profile.about" :key="i">{{ paragraph }}</p>

    <h2>Tecnologias</h2>
    <dl class="about__skills">
      <div v-for="group in profile.skills" :key="group.area">
        <dt>{{ group.area }}</dt>
        <dd>{{ group.items.join(', ') }}</dd>
      </div>
    </dl>

    <h2>Idiomas</h2>
    <ul class="about__list">
      <li v-for="lang in profile.languages" :key="lang.name">
        {{ lang.name }} <span>{{ lang.level }}</span>
      </li>
    </ul>

    <h2>Certificados e cursos</h2>
    <CertificateList />

    <h2 id="contato">Contato</h2>
    <ul class="about__list">
      <li v-for="contact in profile.contacts" :key="contact.label">
        {{ contact.label }}
        <a
          :href="contact.href"
          :target="contact.href.startsWith('http') ? '_blank' : undefined"
          rel="noopener"
          >{{ contact.text }}</a
        >
      </li>
    </ul>
    <p class="about__location">{{ profile.location }}</p>
  </section>
</template>

<style scoped>
.about {
  display: flex;
  flex-direction: column;
  gap: 16px;
  max-width: 760px;
}

.about h2 {
  margin-top: 16px;
  font-size: 1.25rem;
}

.about__skills {
  display: grid;
  gap: 8px;
  margin: 0;
}

.about__skills div {
  display: grid;
  grid-template-columns: 8rem 1fr;
  gap: 12px;
}

.about__skills dt {
  color: var(--color-muted);
}

.about__skills dd {
  margin: 0;
}

.about__list {
  display: grid;
  gap: 8px;
  padding: 0;
  list-style: none;
}

.about__list span,
.about__location {
  color: var(--color-muted);
}

.about__list a {
  margin-left: 8px;
  overflow-wrap: anywhere;
}
</style>
