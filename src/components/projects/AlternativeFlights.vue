<script setup lang="ts">
import { computed } from 'vue'
import DepartureBoard from '@/components/board/DepartureBoard.vue'
import { useProjectsStore } from '@/stores/projects'
import { projectRows } from '@/utils/board'
import { suggestProjects } from '@/utils/suggest'
import { t } from '@/i18n'

// what the visitor typed in the address, e.g. "/projetos/spotfy"
const props = defineProps<{ typed: string }>()

const store = useProjectsStore()
const rows = computed(() => projectRows(suggestProjects(props.typed, store.projects)))
</script>

<template>
  <!-- the cancelled flight's board offers the nearest departures instead -->
  <section v-if="rows.length" class="alt" aria-labelledby="alt-title">
    <h2 id="alt-title" class="alt__title">{{ t('missing.alternatives') }}</h2>
    <DepartureBoard
      :rows="rows"
      :columns="[t('board.start'), t('board.project'), t('board.platform'), t('board.status')]"
      labelledby="alt-title"
    />
  </section>
</template>

<style scoped>
.alt {
  margin-top: var(--space-8);
}

.alt__title {
  margin-bottom: var(--space-4);
  color: var(--ink);
  font-size: clamp(2rem, 4vw, 3.25rem);
}
</style>
