<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { chime } from '@/audio/flapSound'
import { lang, t } from '@/i18n'
import { earn } from '@/utils/miles'

// the browser's own voice reads it: no audio file to download
const supported = ref(false)
const state = ref<'idle' | 'chime' | 'speaking'>('idle')
// how far the voice has read, so the caption can light up as it goes
const spoken = ref(-1)
const tracked = ref(false)
let wait: ReturnType<typeof setTimeout> | undefined

const text = computed(() => t('announce.text'))
const words = computed(() => {
  let at = 0
  return text.value.split(' ').map((word) => {
    const start = at
    at += word.length + 1
    return { word, start }
  })
})

onMounted(() => {
  supported.value = 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window
})
onBeforeUnmount(stop)

function voiceFor(code: string) {
  const voices = speechSynthesis.getVoices()
  const same = (v: SpeechSynthesisVoice) => v.lang.replace('_', '-').toLowerCase()
  return (
    voices.find((v) => same(v) === code.toLowerCase()) ??
    voices.find((v) => same(v).startsWith(code.slice(0, 2)))
  )
}

function play() {
  if (state.value !== 'idle') return stop()
  state.value = 'chime'
  spoken.value = -1
  tracked.value = false
  // the chime first, then the voice, as in a real terminal
  wait = setTimeout(speak, chime())
}

function speak() {
  const code = lang.value === 'pt' ? 'pt-BR' : 'en-US'
  const line = new SpeechSynthesisUtterance(text.value)
  line.lang = code
  const voice = voiceFor(code)
  if (voice) line.voice = voice
  line.rate = 0.95
  line.onboundary = (event) => {
    tracked.value = true
    spoken.value = event.charIndex
  }
  line.onend = () => {
    if (state.value === 'idle') return
    state.value = 'idle'
    earn('announce')
  }
  line.onerror = () => (state.value = 'idle')
  state.value = 'speaking'
  speechSynthesis.cancel()
  speechSynthesis.speak(line)
}

function stop() {
  clearTimeout(wait)
  state.value = 'idle'
  if (supported.value) speechSynthesis.cancel()
}
</script>

<template>
  <span class="announce-wrap">
    <button
      v-if="supported"
      type="button"
      class="announce"
      :aria-pressed="state !== 'idle'"
      @click.stop="play"
    >
      <span aria-hidden="true">{{ state === 'idle' ? '▶' : '■' }}</span>
      {{ state === 'idle' ? t('announce.play') : t('announce.stop') }}
    </button>

    <!-- the words on screen too, like captions, for anyone who can't hear it -->
    <Teleport to="body">
      <Transition name="caption">
        <p v-if="state !== 'idle'" class="caption">
          <span class="caption__tag">{{ t('announce.tag') }}</span>
          <span>
            <span
              v-for="(item, i) in words"
              :key="i"
              class="caption__word"
              :class="{ 'is-lit': state === 'speaking' && (!tracked || item.start <= spoken) }"
              >{{ item.word + ' ' }}
            </span>
          </span>
        </p>
      </Transition>
    </Teleport>
  </span>
</template>

<style scoped>
/* the same small plate as the flip button beside it */
.announce {
  display: inline-flex;
  align-items: center;
  gap: 0.5em;
  min-height: 40px;
  padding: 0 var(--space-3);
  border: 0;
  background: var(--flap);
  color: var(--letter-dim);
  font-family: var(--font-board);
  font-size: 0.9375rem;
  font-weight: 700;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  cursor: pointer;
  transition:
    background-color var(--dur-fast) var(--ease-out),
    color var(--dur-fast) var(--ease-out);
}

.announce:hover,
.announce[aria-pressed='true'] {
  background: var(--steel-dark);
  color: var(--letter);
}

/* captions across the foot of the screen, like a terminal's information display */
.caption {
  position: fixed;
  right: var(--space-4);
  bottom: var(--space-4);
  left: var(--space-4);
  z-index: 24;
  display: grid;
  gap: var(--space-2);
  max-width: 44rem;
  margin-inline: auto;
  padding: var(--space-4) var(--space-5);
  background: var(--board);
  border: 4px solid var(--steel);
  box-shadow:
    inset 0 0 0 2px var(--hinge),
    0 16px 32px -16px rgb(22 23 26 / 0.6);
  font-family: var(--font-board);
  font-size: clamp(1rem, 2.4vw, 1.25rem);
  font-weight: 700;
  letter-spacing: 0.06em;
  line-height: 1.4;
  text-transform: uppercase;
  pointer-events: none;
}

.caption__tag {
  color: var(--amber);
  font-size: 0.8125rem;
  letter-spacing: 0.2em;
}

.caption__word {
  color: var(--lamp-off);
  transition: color 120ms var(--ease-out);
}

.caption__word.is-lit {
  color: var(--letter);
}

.caption-enter-active {
  transition:
    transform 220ms var(--ease-out),
    opacity 220ms var(--ease-out);
}

.caption-leave-active {
  transition:
    transform 160ms var(--ease-out),
    opacity 160ms var(--ease-out);
}

.caption-enter-from,
.caption-leave-to {
  transform: translateY(12px);
  opacity: 0;
}

@media (prefers-reduced-motion: reduce) {
  .caption-enter-from,
  .caption-leave-to {
    transform: none;
  }
}
</style>
