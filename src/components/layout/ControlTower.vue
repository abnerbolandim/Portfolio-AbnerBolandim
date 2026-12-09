<script setup lang="ts">
import { nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { flapClick, setSound, soundOn } from '@/audio/flapSound'
import { setLang, t } from '@/i18n'
import { earn } from '@/utils/miles'
import { setNight } from '@/utils/night'
import { openSecret } from '@/utils/secret'
import { answer, towerOpen, type TowerAction } from '@/utils/tower'

const router = useRouter()
const dialog = ref<HTMLDialogElement>()
const input = ref<HTMLInputElement>()
const log = ref<HTMLElement>()

interface Line {
  id: number
  from: 'you' | 'tower'
  text: string
}
let nextId = 0
const line = (from: Line['from'], text: string): Line => ({ id: nextId++, from, text })

// the talk stays while the visitor moves around, until they clear it
const lines = ref<Line[]>([line('tower', t('tower.hello'))])
const typed = ref('')

// arrow up and down walk back through what was sent, like a terminal
const history: string[] = []
let back = 0

// a page change waits a moment, so the clearance can be read first
const LEAVE_AFTER = 700
let leaveTimer: ReturnType<typeof setTimeout> | undefined
onBeforeUnmount(() => clearTimeout(leaveTimer))

watch(towerOpen, async (open) => {
  if (!open || dialog.value?.open) return
  dialog.value?.showModal()
  await nextTick()
  input.value?.focus()
})

const close = () => dialog.value?.close()

async function scrollDown() {
  await nextTick()
  if (log.value) log.value.scrollTop = log.value.scrollHeight
}

function carryOut(action: TowerAction) {
  if ('go' in action) {
    clearTimeout(leaveTimer)
    leaveTimer = setTimeout(() => {
      close()
      router.push(action.go)
    }, LEAVE_AFTER)
  } else if ('open' in action) {
    window.open(action.open, '_blank', 'noopener')
    earn('cv')
  } else if ('night' in action) setNight(action.night)
  else if ('sound' in action) setSound(action.sound)
  else if ('lang' in action) setLang(action.lang)
  else if ('secret' in action) {
    close()
    openSecret()
  } else if ('clear' in action) lines.value = []
  else if ('close' in action) close()
}

function send() {
  const text = typed.value.trim()
  typed.value = ''
  if (!text) return
  history.push(text)
  back = history.length

  const reply = answer(text, soundOn.value)
  lines.value = [
    ...lines.value,
    line('you', text),
    ...reply.lines.map((l) => line('tower', l)),
  ]
  flapClick()
  earn('tower')
  if (reply.action) carryOut(reply.action)
  scrollDown()
}

function recall(step: -1 | 1) {
  if (!history.length) return
  back = Math.min(history.length, Math.max(0, back + step))
  typed.value = history[back] ?? ''
}
</script>

<template>
  <button type="button" class="tower-sign" aria-haspopup="dialog" @click="towerOpen = true">
    {{ t('tower.open') }} <kbd aria-hidden="true">T</kbd>
  </button>

  <dialog
    ref="dialog"
    class="tower"
    aria-labelledby="tower-title"
    @click.self="close"
    @close="towerOpen = false"
  >
    <div class="tower__board">
      <div class="tower__head">
        <h2 id="tower-title" class="tower__title">
          <span class="tower__lamp" aria-hidden="true" />{{ t('tower.title') }}
        </h2>
        <button type="button" class="tower__close" @click="close">{{ t('tower.close') }}</button>
      </div>

      <!-- role=log reads each new line aloud, without moving the focus away from the field -->
      <div ref="log" class="tower__log" role="log" tabindex="0" :aria-label="t('tower.title')">
        <p v-for="l in lines" :key="l.id" class="tower__line" :class="`is-${l.from}`">
          {{ l.text }}
        </p>
      </div>

      <form class="tower__form" @submit.prevent="send">
        <label for="tower-input" class="sr-only">{{ t('tower.label') }}</label>
        <span class="tower__prompt" aria-hidden="true">&gt;</span>
        <input
          id="tower-input"
          ref="input"
          v-model="typed"
          class="tower__input"
          :placeholder="t('tower.placeholder')"
          autocomplete="off"
          autocapitalize="off"
          spellcheck="false"
          enterkeyhint="send"
          maxlength="60"
          @keydown.up.prevent="recall(-1)"
          @keydown.down.prevent="recall(1)"
        />
        <button type="submit" class="tower__send">{{ t('tower.send') }}</button>
      </form>
    </div>
  </dialog>
</template>

<style scoped>
kbd {
  display: inline-grid;
  place-items: center;
  min-width: 1.9em;
  height: 1.9em;
  padding-inline: 0.35em;
  background: linear-gradient(
    var(--flap) calc(50% - 0.5px),
    var(--hinge) 0 calc(50% + 0.5px),
    var(--flap-dark) 0
  );
  color: var(--letter);
  font-family: var(--font-board);
  font-size: 0.875rem;
  font-weight: 800;
  line-height: 1;
}

/* the footer sign, next to the shortcuts one */
.tower-sign {
  display: inline-flex;
  align-items: center;
  gap: 0.5em;
  min-height: 44px;
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--letter-dim);
  font: inherit;
  letter-spacing: inherit;
  text-transform: inherit;
  cursor: pointer;
  transition: color var(--dur-fast) var(--ease-out);
}

.tower-sign:hover {
  color: var(--letter);
}

/* phones have no T key to press, but they can still type to the tower */
@media (hover: none) and (pointer: coarse) {
  .tower-sign kbd {
    display: none;
  }
}

.tower {
  width: min(40rem, calc(100% - 32px));
  margin: auto;
  padding: 0;
  border: 6px solid var(--steel);
  background: var(--board);
  color: var(--letter);
  box-shadow:
    inset 0 0 0 2px #000,
    0 24px 48px -24px rgb(22 23 26 / 0.55);
}

.tower::backdrop {
  background: rgb(22 23 26 / 0.6);
}

.tower[open] {
  animation: tower-in 200ms var(--ease-out);
}

@keyframes tower-in {
  from {
    opacity: 0;
    transform: scale(0.97);
  }
}

.tower__board {
  display: grid;
  gap: var(--space-4);
  padding: var(--space-5);
}

.tower__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4);
}

.tower__title {
  display: flex;
  align-items: center;
  gap: 0.5em;
  font-family: var(--font-board);
  font-size: clamp(1.5rem, 4vw, 2rem);
  font-weight: 800;
  letter-spacing: 0.08em;
  line-height: 1;
  text-transform: uppercase;
}

/* the radio is on air */
.tower__lamp {
  width: 0.4em;
  height: 0.4em;
  border-radius: 50%;
  background: var(--signal-red);
}

.tower__close {
  min-height: 44px;
  padding: 0 var(--space-3);
  border: 2px solid var(--steel);
  background: transparent;
  color: var(--letter-dim);
  font-family: var(--font-board);
  font-size: 1rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  cursor: pointer;
}

.tower__close:hover {
  color: var(--letter);
}

.tower__log {
  display: grid;
  align-content: start;
  gap: var(--space-1);
  height: min(18rem, 45vh);
  padding: var(--space-3);
  overflow-y: auto;
  background: #000;
  font-family: var(--font-board);
  font-size: 1.0625rem;
  font-weight: 700;
  letter-spacing: 0.04em;
  line-height: 1.35;
  overscroll-behavior: contain;
}

.tower__log:focus-visible {
  outline: 3px solid var(--amber);
  outline-offset: 2px;
}

.tower__line {
  overflow-wrap: anywhere;
}

/* the tower speaks in amber; the visitor's own words stay dim, after a prompt */
.tower__line.is-tower {
  color: var(--amber);
}

.tower__line.is-you {
  margin-top: var(--space-2);
  color: var(--letter-dim);
}

.tower__line.is-you::before {
  content: '> ';
}

.tower__form {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  border: 2px solid var(--steel);
  padding-left: var(--space-3);
}

/* the whole field lights up, so the ring goes on the frame, not on the bare input */
.tower__form:focus-within {
  border-color: var(--amber);
  outline: 3px solid var(--amber);
  outline-offset: 2px;
}

.tower__prompt {
  color: var(--amber);
  font-family: var(--font-board);
  font-weight: 800;
}

/* 16px or more, so phones don't zoom into the field */
.tower__input {
  flex: 1;
  min-width: 0;
  min-height: 44px;
  border: 0;
  background: transparent;
  color: var(--letter);
  caret-color: var(--amber);
  font-family: var(--font-board);
  font-size: 1.125rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}

.tower__input::placeholder {
  color: var(--letter-dim);
}

.tower__input:focus-visible {
  outline: none;
  box-shadow: none;
}

.tower__send {
  align-self: stretch;
  padding: 0 var(--space-4);
  border: 0;
  background: var(--amber);
  color: var(--dark-ink);
  font-family: var(--font-board);
  font-size: 1rem;
  font-weight: 800;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  cursor: pointer;
}

.tower__send:hover {
  background: var(--amber-hover);
}
</style>
