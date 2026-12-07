<script setup lang="ts">
import { CERTIFICATES_URL, certificates, type CertificateArea } from '@/data/certificates'
import { t, tr } from '@/i18n'
import { formatMonth } from '@/utils/date'

const order: CertificateArea[] = [
  'programacao',
  'testes',
  'agil',
  'seguranca',
  'idioma',
  'industria',
  'outros',
]

const groups = order
  .map((area) => ({ area, items: certificates.filter((c) => c.area === area) }))
  .filter((g) => g.items.length)
</script>

<template>
  <div class="certs">
    <section v-for="group in groups" :key="group.area" class="certs__group">
      <h3 class="certs__area">{{ t(`area.${group.area}`) }}</h3>
      <ul>
        <li v-for="cert in group.items" :key="cert.title">
          <a v-if="cert.url" :href="cert.url" target="_blank" rel="noopener">{{
            tr(cert, 'title')
          }}</a>
          <span v-else>{{ tr(cert, 'title') }}</span>
          <span class="certs__meta">{{ cert.issuer }} · {{ formatMonth(cert.issuedAt) }}</span>
        </li>
      </ul>
    </section>
    <a :href="CERTIFICATES_URL" target="_blank" rel="noopener" class="certs__all">{{
      t('certs.all')
    }}</a>
  </div>
</template>

<style scoped>
.certs {
  display: grid;
  gap: var(--space-5);
}

.certs__group {
  display: grid;
  grid-template-columns: 10rem minmax(0, 1fr);
  gap: var(--space-4);
  align-items: start;
}

/* the area is a small black sign, like a platform number */
.certs__area {
  padding: var(--space-1) var(--space-3);
  background: var(--board);
  color: var(--letter);
  font-family: var(--font-board);
  font-size: 0.9375rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

.certs ul {
  display: grid;
  padding: 0;
  list-style: none;
}

.certs li {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 0 var(--space-4);
  padding: var(--space-2) 0;
  border-bottom: 1px solid var(--alu-lo);
  color: var(--ink);
  font-family: var(--font-board);
  font-size: 1.25rem;
  font-weight: 700;
  letter-spacing: 0.02em;
}

/* padding on an inline link grows the finger's target without moving the line */
.certs li a {
  padding-block: 6px;
  color: var(--ink);
  text-decoration-color: var(--amber);
  text-decoration-thickness: 2px;
  text-underline-offset: 0.25em;
}

.certs__meta {
  color: var(--ink-soft);
  font-size: 1rem;
  font-weight: 600;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}

.certs__all {
  justify-self: start;
  color: var(--ink);
  font-family: var(--font-board);
  font-size: 1.0625rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  text-decoration-color: var(--amber);
  text-decoration-thickness: 3px;
  text-underline-offset: 0.35em;
}

@media print {
  .certs__area {
    padding: 0;
  }

  .certs li {
    break-inside: avoid;
    font-size: 1.0625rem;
  }

  .certs li a {
    padding-block: 0;
  }

  /* the credentials live online; paper only needs the list */
  .certs__all {
    display: none;
  }
}

@media (max-width: 600px) {
  .certs__group {
    grid-template-columns: 1fr;
    gap: var(--space-2);
  }

  .certs__area {
    justify-self: start;
  }

  /* on a phone the issuer always sits under the title, short title or long */
  .certs li {
    flex-direction: column;
  }
}
</style>
