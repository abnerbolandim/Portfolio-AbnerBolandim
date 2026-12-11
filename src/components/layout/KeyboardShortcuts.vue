<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { flapClick } from '@/audio/flapSound'
import { t } from '@/i18n'
import { earn } from '@/utils/miles'
import { towerOpen } from '@/utils/tower'
import { planeOn, setPlane } from '@/utils/plane'

const STORAGE_KEY = 'shortcuts'
const router = useRouter()

// the four parts of the site are platforms 1 to 4, in the same order as the menu
const PLATFORMS = [
  { key: '1', to: '/', label: 'nav.departures' },
  { key: '2', to: '/projetos', label: 'nav.projects' },
  { key: '3', to: '/sobre', label: 'nav.journey' },
  { key: '4', to: '/sobre#contato', label: 'nav.contact' },
] as const

// one-key shortcuts can be turned off (WCAG 2.1.4), and the choice is remembered
function saved() {
  try {
    return localStorage.getItem(STORAGE_KEY) !== 'off'
  } catch {
    return true
  }
}
const enabled = ref(saved())

function setEnabled(on: boolean) {
  enabled.value = on
  try {
    localStorage.setItem(STORAGE_KEY, on ? 'on' : 'off')
  } catch {
    // the choice just won't be remembered
  }
}

const dialog = ref<HTMLDialogElement>()
// the contents only exist while it's open, so the page starts up without building them
const shown = ref(false)

async function open() {
  if (dialog.value?.open) return
  shown.value = true
  await nextTick()
  dialog.value?.showModal()
  flapClick()
  earn('keys')
}

const close = () => dialog.value?.close()

// letters typed into a field are text, not shortcuts
const TEXT_INPUTS = /^(text|search|email|url|tel|password|number)$/
function typing(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return false
  if (target.isContentEditable || /^(TEXTAREA|SELECT)$/.test(target.tagName)) return true
  return target instanceof HTMLInputElement && TEXT_INPUTS.test(target.type)
}

async function search() {
  if (router.currentRoute.value.path !== '/') await router.push('/')
  // the home page opens after the page transition, so wait for the field to exist
  const start = performance.now()
  const find = () => {
    const input = document.getElementById('lookup-input')
    if (input) {
      input.focus({ preventScroll: true })
      input.scrollIntoView?.({ block: 'center' })
    } else if (performance.now() - start < 1500) requestAnimationFrame(find)
  }
  find()
}

function onKey(event: KeyboardEvent) {
  if (!enabled.value || event.repeat || event.ctrlKey || event.metaKey || event.altKey) return
  if (typing(event.target)) return

  const platform = PLATFORMS.find((p) => p.key === event.key)
  if (platform) {
    event.preventDefault()
    close()
    router.push(platform.to)
  } else if (event.key === '/') {
    event.preventDefault()
    close()
    search()
  } else if (event.key.toLowerCase() === 't' && !event.shiftKey) {
    event.preventDefault()
    close()
    towerOpen.value = true
  } else if (event.key.toLowerCase() === 'a' && !event.shiftKey) {
    event.preventDefault()
    setPlane(!planeOn.value)
  } else if (event.key === ']') {
    event.preventDefault()
    if (dialog.value?.open) close()
    else open()
  }
}

onMounted(() => document.addEventListener('keydown', onKey))
onBeforeUnmount(() => document.removeEventListener('keydown', onKey))
</script>

<template>
  <button type="button" class="keys-sign" aria-haspopup="dialog" @click="open">
    {{ t('keys.open') }} <kbd aria-hidden="true">]</kbd>
  </button>

  <!-- a click on the dim area around the board closes it -->
  <dialog
    ref="dialog"
    class="keys"
    aria-labelledby="keys-title"
    @click.self="close"
    @close="shown = false"
  >
    <div v-if="shown" class="keys__board">
      <h2 id="keys-title" class="keys__title">{{ t('keys.title') }}</h2>

      <dl class="keys__list">
        <div v-for="platform in PLATFORMS" :key="platform.key">
          <dt>
            <kbd>{{ platform.key }}</kbd>
          </dt>
          <dd>{{ t(platform.label) }}</dd>
        </div>
        <div>
          <dt><kbd>/</kbd></dt>
          <dd>{{ t('keys.search') }}</dd>
        </div>
        <div>
          <dt><kbd>T</kbd></dt>
          <dd>{{ t('keys.tower') }}</dd>
        </div>
        <div>
          <dt><kbd>A</kbd></dt>
          <dd>{{ t('keys.plane') }}</dd>
        </div>
        <div>
          <dt><kbd>]</kbd></dt>
          <dd>{{ t('keys.help') }}</dd>
        </div>
        <div>
          <dt><kbd>Esc</kbd></dt>
          <dd>{{ t('keys.close') }}</dd>
        </div>
      </dl>

      <label class="keys__toggle">
        <input
          type="checkbox"
          :checked="enabled"
          @change="setEnabled(($event.target as HTMLInputElement).checked)"
        />
        {{ t('keys.on') }}
      </label>
      <p class="keys__note">{{ t('keys.note') }}</p>
      <label class="keys__toggle">
        <input
          type="checkbox"
          :checked="planeOn"
          @change="setPlane(($event.target as HTMLInputElement).checked)"
        />
        {{ t('keys.planeOn') }}
      </label>

      <button type="button" class="keys__close" @click="close">{{ t('keys.close') }}</button>
    </div>
  </dialog>
</template>

<style scoped>
/* keys look like single flap cells: two halves and a hinge */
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
  font-weight: 800;
  letter-spacing: 0.04em;
  line-height: 1;
}

/* the sign in the footer that opens the board */
.keys-sign {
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

.keys-sign:hover {
  color: var(--letter);
}

.keys-sign kbd {
  font-size: 0.875rem;
}

/* touch-only screens have no keys to press */
@media (hover: none) and (pointer: coarse) {
  .keys-sign {
    display: none;
  }
}

.keys {
  width: min(26rem, calc(100% - 32px));
  /* the global reset removes the margin that centres a dialog */
  margin: auto;
  padding: 0;
  border: 6px solid var(--steel);
  background: var(--board);
  color: var(--letter);
  box-shadow:
    inset 0 0 0 2px #000,
    0 24px 48px -24px rgb(22 23 26 / 0.55);
}

.keys::backdrop {
  background: rgb(22 23 26 / 0.6);
}

.keys[open] {
  animation: keys-in 200ms var(--ease-out);
}

@keyframes keys-in {
  from {
    opacity: 0;
    transform: scale(0.97);
  }
}

.keys__board {
  display: grid;
  gap: var(--space-4);
  padding: var(--space-5);
  font-family: var(--font-board);
  text-transform: uppercase;
}

.keys__title {
  font-size: clamp(1.75rem, 4vw, 2.25rem);
  font-weight: 800;
  letter-spacing: 0.08em;
  line-height: 1;
}

.keys__list {
  display: grid;
  margin: 0;
}

.keys__list div {
  display: flex;
  align-items: center;
  gap: var(--space-4);
  padding-block: var(--space-2);
  border-bottom: 2px solid #000;
}

.keys__list dt {
  min-width: 3.2rem;
  font-size: 1.125rem;
}

.keys__list dd {
  margin: 0;
  font-size: 1.0625rem;
  font-weight: 700;
  letter-spacing: 0.14em;
}

.keys__toggle {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  min-height: 44px;
  font-size: 1rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  cursor: pointer;
}

.keys__toggle input {
  width: 22px;
  height: 22px;
  margin: 0;
  accent-color: var(--amber);
  cursor: pointer;
}

.keys__note {
  margin-top: calc(var(--space-3) * -1);
  color: var(--letter-dim);
  font-size: 0.875rem;
  font-weight: 700;
  letter-spacing: 0.14em;
}

.keys__close {
  justify-self: start;
  min-height: 48px;
  padding: var(--space-2) var(--space-6);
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

.keys__close:hover {
  background: var(--steel-dark);
}

@media (prefers-reduced-motion: reduce) {
  .keys[open] {
    animation-name: keys-fade;
  }
}

@keyframes keys-fade {
  from {
    opacity: 0;
  }
}
</style>
