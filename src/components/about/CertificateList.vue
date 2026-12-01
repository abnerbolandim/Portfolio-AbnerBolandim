<script setup lang="ts">
import {
  AREA_LABELS,
  CERTIFICATES_URL,
  certificates,
  type CertificateArea,
} from '@/data/certificates'
import { formatMonth } from '@/utils/date'

const order = Object.keys(AREA_LABELS) as CertificateArea[]

const groups = order
  .map((area) => ({ area, items: certificates.filter((c) => c.area === area) }))
  .filter((g) => g.items.length)
</script>

<template>
  <div class="certs">
    <section v-for="group in groups" :key="group.area" class="certs__group">
      <h3 class="certs__area label">{{ AREA_LABELS[group.area] }}</h3>
      <ul>
        <li v-for="cert in group.items" :key="cert.title">
          <a v-if="cert.url" :href="cert.url" target="_blank" rel="noopener">{{ cert.title }}</a>
          <span v-else>{{ cert.title }}</span>
          <span class="certs__meta">{{ cert.issuer }} · {{ formatMonth(cert.issuedAt) }}</span>
        </li>
      </ul>
    </section>
    <a :href="CERTIFICATES_URL" target="_blank" rel="noopener" class="certs__all"
      >Ver todos com as credenciais no LinkedIn</a
    >
  </div>
</template>

<style scoped>
.certs {
  display: grid;
  gap: var(--space-5);
}

.certs__group {
  display: grid;
  grid-template-columns: 9rem minmax(0, 1fr);
  gap: var(--space-4);
  padding-top: var(--space-3);
  border-top: 1px solid var(--rule);
}

.certs__area {
  font-family: var(--font-body);
  font-weight: 500;
  line-height: 1.6;
}

.certs ul {
  display: grid;
  gap: var(--space-2);
  padding: 0;
  list-style: none;
}

.certs li {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 0 var(--space-4);
}

.certs__meta {
  color: var(--bone-muted);
  font-size: var(--text-sm);
}

.certs__all {
  justify-self: start;
  font-size: var(--text-sm);
}

@media (max-width: 600px) {
  .certs__group {
    grid-template-columns: 1fr;
    gap: var(--space-2);
  }
}
</style>
