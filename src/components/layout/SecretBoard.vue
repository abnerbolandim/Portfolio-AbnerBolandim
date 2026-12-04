<script setup lang="ts">
import { onBeforeUnmount, onMounted, watch } from 'vue'
import { RouterLink } from 'vue-router'
import SplitFlap from '@/components/board/SplitFlap.vue'
import { rattle } from '@/audio/flapSound'
import { t } from '@/i18n'
import { openSecret, secretOpen as open } from '@/utils/secret'

const WORD = 'abner'

let typed = ''
let timer: ReturnType<typeof setTimeout> | undefined

const close = () => {
  open.value = false
  clearTimeout(timer)
}

function onKey(event: KeyboardEvent) {
  const target = event.target as HTMLElement | null
  if (target?.closest('input, textarea, select, [contenteditable]')) return
  if (event.ctrlKey || event.metaKey || event.altKey || event.key.length !== 1) return

  // keep only the last few letters, enough to spot the word
  typed = (typed + event.key.toLowerCase()).slice(-WORD.length)
  if (typed !== WORD) return
  typed = ''
  openSecret()
}

// however it was opened, it rattles in and closes itself after a while
watch(open, (now) => {
  if (!now) return
  rattle(10)
  clearTimeout(timer)
  timer = setTimeout(close, 12_000)
})

onMounted(() => {
  document.addEventListener('keydown', onKey)
  // the clue sits where developers look
  console.info(
    '%cpsst: type "abner" anywhere on the site.',
    'font: 700 14px sans-serif; color: #f5a623',
  )
})
onBeforeUnmount(() => {
  document.removeEventListener('keydown', onKey)
  clearTimeout(timer)
})
</script>

<template>
  <Transition name="secret">
    <aside v-if="open" class="secret" role="status" :aria-label="t('secret.label')">
      <p class="secret__title">
        <SplitFlap :segments="[{ text: t('secret.title'), amber: true }]" />
      </p>
      <p class="secret__text">{{ t('secret.text') }}</p>
      <div class="secret__actions">
        <RouterLink to="/sobre#contato" class="sign sign--amber" @click="close">{{
          t('secret.cta')
        }}</RouterLink>
        <button type="button" class="secret__close" @click="close">
          {{ t('keys.close') }}
        </button>
      </div>
    </aside>
  </Transition>
</template>

<style scoped>
/* a special announcement board that drops in at the foot of the screen */
.secret {
  position: fixed;
  right: var(--space-4);
  bottom: var(--space-4);
  left: var(--space-4);
  z-index: 20;
  display: grid;
  gap: var(--space-3);
  max-width: 34rem;
  margin-inline: auto;
  padding: var(--space-5);
  background: var(--board);
  border: 6px solid var(--steel);
  box-shadow:
    inset 0 0 0 2px var(--hinge),
    0 24px 48px -24px rgb(22 23 26 / 0.55);
  color: var(--letter);
}

.secret__title {
  --cell: clamp(18px, 4vw, 30px);
  max-width: none;
}

.secret__text {
  color: var(--letter);
  font-size: 1.0625rem;
  line-height: 1.5;
}

.secret__actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-3);
}

.secret__close {
  min-height: 52px;
  padding: var(--space-2) var(--space-5);
  border: 0;
  background: var(--board);
  box-shadow: inset 0 0 0 2px var(--steel);
  color: var(--letter);
  font-family: var(--font-board);
  font-size: 1.0625rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  cursor: pointer;
  transition: background-color var(--dur-fast) var(--ease-out);
}

.secret__close:hover {
  background: var(--steel-dark);
}

.secret-enter-active {
  transition:
    transform 320ms var(--ease-out),
    opacity 320ms var(--ease-out);
}

.secret-leave-active {
  transition:
    transform 200ms var(--ease-out),
    opacity 200ms var(--ease-out);
}

.secret-enter-from,
.secret-leave-to {
  transform: translateY(24px);
  opacity: 0;
}

@media (prefers-reduced-motion: reduce) {
  .secret-enter-from,
  .secret-leave-to {
    transform: none;
  }
}
</style>
