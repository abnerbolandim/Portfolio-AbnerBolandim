<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import SplitFlap from '@/components/board/SplitFlap.vue'
import { chime } from '@/audio/flapSound'
import { wearing } from '@/utils/shop'
import { lang, t } from '@/i18n'
import { earn } from '@/utils/miles'
import { litByChar, litByTime, spokenLine, wordTimings } from '@/utils/announce'

// the browser's own voice reads it: no audio file to download
const supported = ref(false)
// after the voice, the caption turns into a call to the contact gate
const state = ref<'idle' | 'chime' | 'speaking' | 'gate'>('idle')
const busy = computed(() => state.value === 'chime' || state.value === 'speaking')

const RATE = 0.95
const text = computed(() => t('announce.text'))
const words = computed(() => wordTimings(text.value, RATE, lang.value))
// how many words the voice has reached, so the caption lights up as it goes
const lit = ref(0)
let reported = false
let startedAt = 0
let frame = 0

// the gate closes by itself, unless the visitor is reading it or about to click
const GATE_MS = 10_000
const held = ref(false)
let wait: ReturnType<typeof setTimeout> | undefined
let gateTimer: ReturnType<typeof setTimeout> | undefined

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
  if (busy.value) return stop()
  clearTimeout(gateTimer)
  // phones only let a page talk from inside the tap itself, so a silent line is
  // spoken right now; the real one, a second later, is then allowed through
  if (speechSynthesis.speaking || speechSynthesis.pending) speechSynthesis.cancel()
  const unlock = new SpeechSynthesisUtterance(' ')
  unlock.volume = 0
  speechSynthesis.speak(unlock)

  state.value = 'chime'
  lit.value = 0
  reported = false
  // the chime first, then the voice, as in a real terminal
  wait = setTimeout(speak, chime())
}

function speak() {
  const code = lang.value === 'pt' ? 'pt-BR' : 'en-US'
  const line = new SpeechSynthesisUtterance(spokenLine(words.value))
  line.lang = code
  const voice = voiceFor(code)
  if (voice) line.voice = voice
  line.rate = RATE
  // the captain's voice from the miles shop: same words, lower
  if (wearing('captain')) line.pitch = 0.6
  line.onstart = () => {
    startedAt = performance.now()
  }
  // a voice that says where it is wins over the estimate
  line.onboundary = (event) => {
    if (event.name && event.name !== 'word') return
    reported = true
    lit.value = litByChar(words.value, event.charIndex)
  }
  line.onend = () => {
    if (state.value !== 'speaking') return
    cancelAnimationFrame(frame)
    lit.value = words.value.length
    // a beat with every word lit, then the gate flips in
    wait = setTimeout(openGate, 600)
  }
  line.onerror = () => {
    if (state.value === 'speaking') stop()
  }
  state.value = 'speaking'
  startedAt = performance.now()
  speechSynthesis.speak(line)
  follow()
}

function follow() {
  frame = requestAnimationFrame(() => {
    if (state.value !== 'speaking') return
    if (!reported) lit.value = litByTime(words.value, performance.now() - startedAt)
    follow()
  })
}

function openGate() {
  state.value = 'gate'
  held.value = false
  gateTimer = setTimeout(closeGate, GATE_MS)
}

// pointing at it or tabbing into it keeps it open until closed by hand
function hold() {
  if (state.value !== 'gate' || held.value) return
  held.value = true
  clearTimeout(gateTimer)
}

function closeGate() {
  clearTimeout(gateTimer)
  state.value = 'idle'
  earn('announce')
}

function stop() {
  clearTimeout(wait)
  clearTimeout(gateTimer)
  cancelAnimationFrame(frame)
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
      data-cursor="listen"
      :aria-pressed="busy"
      @click.stop="play"
    >
      <span aria-hidden="true">{{ busy ? '■' : '▶' }}</span>
      {{ busy ? t('announce.stop') : t('announce.play') }}
    </button>

    <Teleport to="body">
      <Transition name="caption" mode="out-in">
        <!-- the words on screen too, like captions, for anyone who can't hear it -->
        <p v-if="busy" key="speech" class="caption">
          <span class="caption__tag">{{ t('announce.tag') }}</span>
          <span>
            <span
              v-for="(item, i) in words"
              :key="i"
              class="caption__word"
              :class="{ 'is-lit': i < lit }"
              >{{ item.word + ' ' }}
            </span>
          </span>
        </p>

        <!-- the last call: flips in like a board panel and flashes to catch the eye -->
        <div
          v-else-if="state === 'gate'"
          key="gate"
          class="caption caption--gate"
          role="status"
          @mouseenter="hold"
          @focusin="hold"
        >
          <p class="caption__call">
            <span class="caption__lamp" aria-hidden="true" />
            <SplitFlap :segments="[{ text: t('announce.gateTag'), amber: true }]" />
          </p>
          <p class="caption__gate">{{ t('announce.gateText') }}</p>
          <div class="caption__actions">
            <RouterLink to="/sobre#contato" class="sign sign--amber" @click="closeGate">{{
              t('announce.gateGo')
            }}</RouterLink>
            <button type="button" class="caption__close" @click="closeGate">
              {{ t('keys.close') }}
            </button>
          </div>
          <!-- how long until it closes by itself -->
          <span v-if="!held" class="caption__timer" aria-hidden="true" />
        </div>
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

/* the gate call takes clicks, unlike the captions */
.caption--gate {
  pointer-events: auto;
  overflow: hidden;
}

.caption__gate {
  max-width: none;
  color: var(--letter);
}

.caption__actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-3);
  margin-top: var(--space-1);
}

.caption__close {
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

.caption__close:hover {
  background: var(--steel-dark);
}

/* a thin amber line along the bottom that runs out as the gate closes */
.caption__timer {
  position: absolute;
  right: 0;
  bottom: 0;
  left: 0;
  height: 3px;
  background: var(--amber);
  transform-origin: left;
  animation: run-out 10s linear both;
}

@keyframes run-out {
  to {
    transform: scaleX(0);
  }
}

.caption__call {
  --cell: clamp(14px, 3.6vw, 34px);
  display: flex;
  align-items: center;
  gap: var(--space-3);
  max-width: none;
}

/* the warning lamp beside the call, blinking like the one over a gate desk */
.caption__lamp {
  flex: none;
  width: 14px;
  height: 14px;
  border-radius: 50%;
  background: var(--signal-red);
  box-shadow: 0 0 10px 2px rgb(224 87 74 / 0.7);
  animation: lamp 900ms steps(1) infinite;
}

@keyframes lamp {
  50% {
    background: var(--lamp-off);
    box-shadow: none;
  }
}

/* the panel drops in from its top hinge, like a flap falling into place */
.caption--gate.caption-enter-active {
  transform-origin: top;
  animation: gate-in 560ms var(--ease-out);
}

@keyframes gate-in {
  0% {
    transform: perspective(900px) rotateX(-80deg);
    opacity: 0;
  }
  60% {
    transform: perspective(900px) rotateX(10deg);
    opacity: 1;
  }
  100% {
    transform: none;
  }
}

/* then an amber frame flashes twice around it */
.caption--gate::after {
  content: '';
  position: absolute;
  inset: 0;
  border: 4px solid var(--amber);
  opacity: 0;
  pointer-events: none;
  animation: gate-flash 420ms var(--ease-out) 560ms 2;
}

@keyframes gate-flash {
  40% {
    opacity: 1;
  }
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
  .caption__timer {
    display: none;
  }

  .caption__lamp,
  .caption--gate::after {
    animation: none;
  }

  .caption--gate.caption-enter-active {
    animation: none;
  }

  .caption-enter-from,
  .caption-leave-to {
    transform: none;
  }
}
</style>
