<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { profile } from '@/data/profile'
import { flapClick } from '@/audio/flapSound'
import { t } from '@/i18n'
import { stamp } from '@/utils/passport'
import { earn } from '@/utils/miles'
import { wearing } from '@/utils/shop'
import { mailLink, type Seat } from '@/utils/seats'
import { askTilt, tilt, tiltAsk } from '@/utils/tilt'
import { doneHint, hintsDone } from '@/utils/hints'

const props = defineProps<{ seat?: Seat }>()

const email = profile.contacts.find((c) => c.href.startsWith('mailto:'))!
const others = profile.contacts.filter((c) => c !== email)

// the reader writes their company on the pass and picks a seat on the map;
// the e-mail then opens with both in the subject and a first line to start from
const company = ref('')
const mailto = computed(() =>
  mailLink(
    email.href,
    [t('pass.subject'), props.seat ? t(`seat.${props.seat.motive}`) : '', company.value.trim()],
    props.seat ? t(`seat.${props.seat.motive}Body`) : undefined,
  ),
)
const code = computed(() => (props.seat ? `AB 2026 · ${props.seat.code}` : 'AB 2026'))

// the wrapper is watched: the hidden pass itself never counts as on screen
const wrap = ref<HTMLElement>()
// 'wait' hides the pass until it scrolls into view, then it prints out of the slot
const printed = ref<'wait' | 'print' | 'done'>('done')
let observer: IntersectionObserver | undefined

onMounted(() => {
  if (typeof IntersectionObserver === 'undefined') return
  const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  if (!reduce) printed.value = 'wait'
  observer = new IntersectionObserver(
    ([entry]) => {
      if (!entry?.isIntersecting) return
      if (!reduce) printed.value = 'print'
      // reaching the pass is the last stop in the passport
      stamp('contact')
      observer?.disconnect()
    },
    { threshold: 0.3 },
  )
  observer.observe(wrap.value!)
})
onBeforeUnmount(() => observer?.disconnect())

// held in the hand: the pass leans toward the mouse and a hologram slides across it.
// touch and reduced motion keep it flat
const TILT = 7
let pointer: { x: number; y: number } | undefined
let frameId = 0

function lean() {
  frameId = 0
  const el = wrap.value
  if (!el || !pointer) return
  const box = el.getBoundingClientRect()
  const px = Math.min(1, Math.max(0, (pointer.x - box.left) / box.width))
  const py = Math.min(1, Math.max(0, (pointer.y - box.top) / box.height))
  el.style.setProperty('--tilt-x', `${((px - 0.5) * TILT * 2).toFixed(2)}deg`)
  el.style.setProperty('--tilt-y', `${((0.5 - py) * TILT * 2).toFixed(2)}deg`)
  // the rainbow band runs against the pointer, as on a real foil
  el.style.setProperty('--holo', `${(100 - px * 100).toFixed(1)}%`)
}

function onPointerMove(event: PointerEvent) {
  if (event.pointerType === 'touch') return
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
  pointer = { x: event.clientX, y: event.clientY }
  wrap.value?.classList.add('is-held')
  frameId ||= requestAnimationFrame(lean)
}

function onPointerLeave() {
  pointer = undefined
  cancelAnimationFrame(frameId)
  frameId = 0
  const el = wrap.value
  el?.classList.remove('is-held')
  el?.style.setProperty('--tilt-x', '0deg')
  el?.style.setProperty('--tilt-y', '0deg')
}
onBeforeUnmount(() => cancelAnimationFrame(frameId))

// on a phone the pass follows the hand instead: tip the phone and the foil slides
watch(tilt, (now) => {
  const el = wrap.value
  if (!el || !now || pointer) return
  el.classList.add('is-held')
  el.style.setProperty('--tilt-x', `${(now.x * TILT).toFixed(2)}deg`)
  el.style.setProperty('--tilt-y', `${(-now.y * TILT).toFixed(2)}deg`)
  el.style.setProperty('--holo', `${(50 - now.x * 50).toFixed(1)}%`)
  // a real tip of the hand, not just a tremble, retires the tip
  if (Math.abs(now.x) > 0.4 || Math.abs(now.y) > 0.4) doneHint('tilt')
})

// the tip waits until the phone is known to report motion
const tiltTip = computed(() => !!tilt.value && !hintsDone.value.includes('tilt'))

const stamped = ref(false)
let timer: ReturnType<typeof setTimeout> | undefined

async function copyEmail() {
  try {
    await navigator.clipboard.writeText(email.text)
  } catch {
    return // no clipboard access: the mailto link still works
  }
  stamped.value = true
  flapClick()
  clearTimeout(timer)
  timer = setTimeout(() => (stamped.value = false), 2400)
}

// the pass as a picture to keep: phones open their share sheet, computers download it
const BAGGAGE = 'C# · .NET · React · TypeScript'
const saving = ref(false)

async function savePass() {
  if (saving.value) return
  saving.value = true
  try {
    const { passPicture } = await import('@/utils/passImage')
    const [user, domain] = email.text.split('@')
    const blob = await passPicture({
      title: t('pass.title'),
      code: code.value,
      fields: [
        { label: t('pass.passenger'), value: profile.name },
        { label: t('pass.from'), value: profile.location },
        { label: t('pass.to'), value: company.value.trim() || t('pass.toValue') },
        { label: t('pass.class'), value: 'Full Stack' },
        { label: t('pass.boarding'), value: t('pass.now') },
        { label: t('pass.baggage'), value: BAGGAGE },
      ],
      stubTitle: t('pass.stub'),
      // the other contacts as plain addresses, without https://www.
      contacts: [
        `${user}@`,
        domain!,
        'abnerbolandim.vercel.app',
        ...others.map((c) => c.href.replace(/^https:\/\/(www\.)?/, '')),
      ],
      stamp: t('pass.confirmed'),
    })
    if (!blob) return
    const file = new File([blob], `${t('pass.fileName')}.png`, { type: 'image/png' })
    const touch = window.matchMedia?.('(pointer: coarse)').matches
    if (touch && navigator.canShare?.({ files: [file] })) {
      await navigator.share({ files: [file], title: t('pass.title') }).catch(() => {})
    } else {
      const url = URL.createObjectURL(file)
      const link = document.createElement('a')
      link.href = url
      link.download = file.name
      link.click()
      setTimeout(() => URL.revokeObjectURL(url), 1000)
    }
    flapClick()
    earn('pass')
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <div ref="wrap" class="pass-wrap" @pointermove="onPointerMove" @pointerleave="onPointerLeave">
    <!-- above the pass: on a phone the pass is taller than the screen -->
    <button v-if="tiltAsk" type="button" class="pass-tilt" @click="askTilt">
      <span aria-hidden="true">↻</span> {{ t('pass.tilt') }}
    </button>
    <p v-else-if="tiltTip" class="touch-hint pass-hint">
      <span aria-hidden="true">↻</span> {{ t('hint.tilt') }}
    </p>
    <div class="pass" :data-print="printed">
      <div class="pass__main">
        <p class="pass__band">
          <span>{{ t('pass.title') }}</span>
          <span aria-hidden="true">{{ code }}</span>
        </p>

        <dl class="pass__fields">
          <div class="pass__wide">
            <dt>{{ t('pass.passenger') }}</dt>
            <dd>{{ profile.name }}</dd>
          </div>
          <div>
            <dt>{{ t('pass.from') }}</dt>
            <dd>{{ profile.location }}</dd>
          </div>
          <div>
            <dt>
              <label for="pass-company">{{ t('pass.to') }}</label>
              <span class="pass__write" aria-hidden="true">· {{ t('pass.write') }}</span>
            </dt>
            <dd>
              <input
                id="pass-company"
                v-model="company"
                class="pass__company"
                :placeholder="t('pass.toValue')"
                aria-describedby="pass-company-hint"
                autocomplete="organization"
                spellcheck="false"
                maxlength="22"
              />
              <span id="pass-company-hint" class="sr-only">{{ t('pass.companyHint') }}</span>
            </dd>
          </div>
          <div>
            <dt>{{ t('pass.class') }}</dt>
            <dd>Full Stack</dd>
          </div>
          <div>
            <dt>{{ t('pass.boarding') }}</dt>
            <dd class="pass__now">{{ t('pass.now') }}</dd>
          </div>
          <div class="pass__wide">
            <dt>{{ t('pass.baggage') }}</dt>
            <dd>{{ BAGGAGE }}</dd>
          </div>
        </dl>

        <span class="pass__barcode" aria-hidden="true" />

        <!-- a souvenir from the miles shop, stuck over the barcode where it hides no text -->
        <span v-if="wearing('sticker')" class="pass__sticker" aria-hidden="true">
          <span>{{ t('shop.stickerTop') }}</span>
          <b>✈</b>
          <span>{{ t('shop.stickerBottom') }}</span>
        </span>
      </div>

      <div class="pass__stub">
        <p class="pass__stub-title">{{ t('pass.stub') }}</p>

        <!-- the address breaks after the @, never inside a word; a click also copies it,
             since most people have no mail app to open -->
        <a :href="mailto" class="pass__email" @click="copyEmail"
          >{{ email.text.split('@')[0] }}@<wbr />{{ email.text.split('@')[1] }}</a
        >
        <button type="button" class="pass__copy" data-cursor="copy" @click="copyEmail">
          {{ t('contact.copy') }}
        </button>
        <button
          type="button"
          class="pass__copy"
          data-cursor="save"
          :disabled="saving"
          @click="savePass"
        >
          <span aria-hidden="true">↓</span> {{ saving ? t('pass.saving') : t('pass.save') }}
        </button>

        <ul class="pass__links">
          <li v-for="contact in others" :key="contact.label">
            <a :href="contact.href" target="_blank" rel="noopener">{{ contact.label }}</a>
          </li>
          <li v-for="file in profile.cv" :key="file.href">
            <a
              :href="file.href"
              :hreflang="file.lang"
              target="_blank"
              rel="noopener"
              @click="earn('cv')"
              @auxclick="earn('cv')"
              >{{ t('pass.cv') }} {{ file.lang === 'en' ? 'EN' : 'PT' }}</a
            >
          </li>
        </ul>
      </div>

      <span class="pass__holo" aria-hidden="true" />

      <Transition name="stamp">
        <span v-if="stamped" class="pass__stamp" aria-hidden="true">{{ t('pass.stamp') }}</span>
      </Transition>
    </div>
    <p class="sr-only" aria-live="polite">{{ stamped ? t('contact.emailCopied') : '' }}</p>
  </div>
</template>

<style scoped>
/* the mask below would cut a box-shadow, so the lift sits on a wrapper */
.pass-wrap {
  max-width: 52rem;
  filter: drop-shadow(0 14px 22px rgb(0 0 0 / 0.22));
  transform: perspective(1100px) rotateX(var(--tilt-y, 0deg)) rotateY(var(--tilt-x, 0deg));
  transition: transform 400ms var(--ease-out);
}

/* iPhones ask before sharing motion, so the visitor turns it on here */
.pass-tilt {
  display: inline-flex;
  align-items: center;
  gap: 0.5em;
  min-height: 44px;
  margin-bottom: var(--space-3);
  padding: 0 var(--space-4);
  border: 0;
  background: var(--board);
  color: var(--letter);
  font-family: var(--font-board);
  font-size: 0.875rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  cursor: pointer;
}

.pass-hint {
  margin: 0 0 var(--space-3);
}

@media print {
  .pass-tilt,
  .pass-hint {
    display: none;
  }
}

/* a foil band in pastel rainbow, tinting the paper but never the ink, while the pass is held */
.pass__holo {
  position: absolute;
  inset: 0;
  z-index: 2;
  pointer-events: none;
  background: linear-gradient(
      115deg,
      transparent 30%,
      #ffc4d6 38%,
      #c4e8ff 46%,
      #d2ffc4 54%,
      #fff3b0 62%,
      transparent 70%
    )
    var(--holo, 50%) 0 / 300% 100%;
  mix-blend-mode: multiply;
  opacity: 0;
  transition: opacity 300ms var(--ease-out);
}

.is-held .pass__holo {
  opacity: 0.7;
}

/* a paper boarding pass: the body on the left, the stub you keep on the right */
.pass {
  --stub: 15.5rem;
  --paper: var(--letter);
  /* paper stays paper at night */
  --ink: var(--dark-ink);
  --ink-soft: var(--dark-ink-soft);
  position: relative;
  display: grid;
  grid-template-columns: minmax(0, 1fr) var(--stub);
  background: var(--paper);
  color: var(--ink);
  /* the two notches where the stub tears off */
  mask:
    radial-gradient(circle 11px at calc(100% - var(--stub)) 0, #0000 10.5px, #000 11px) top / 100%
      51% no-repeat,
    radial-gradient(circle 11px at calc(100% - var(--stub)) 100%, #0000 10.5px, #000 11px) bottom /
      100% 51% no-repeat;
}

.pass__main {
  position: relative;
  display: grid;
  align-content: start;
  min-width: 0;
}

.pass__band {
  display: flex;
  max-width: none;
  justify-content: space-between;
  gap: var(--space-4);
  padding: var(--space-3) var(--space-5);
  background: var(--amber);
  font-family: var(--font-board);
  font-size: 0.9375rem;
  font-weight: 800;
  letter-spacing: 0.22em;
  text-transform: uppercase;
}

/* the flight code and seat stay together, like on a printed pass */
.pass__band span:last-child {
  flex-shrink: 0;
  white-space: nowrap;
}

.pass__fields {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--space-4) var(--space-5);
  margin: 0;
  padding: var(--space-5);
}

.pass__wide {
  grid-column: 1 / -1;
}

.pass__fields dt {
  color: var(--ink-soft);
  font-family: var(--font-board);
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.22em;
  text-transform: uppercase;
}

.pass__fields dd {
  margin: 2px 0 0;
  font-family: var(--font-board);
  font-size: clamp(1.25rem, 1.8vw, 1.625rem);
  font-weight: 800;
  line-height: 1.1;
  text-transform: uppercase;
}

.pass__wide:first-child dd {
  font-size: clamp(1.75rem, 3vw, 2.5rem);
}

/* the one field the reader fills in, ruled like a line on paper */
.pass__write {
  margin-left: 0.4em;
  color: var(--ink-soft);
  letter-spacing: 0.12em;
}

/* a 44px target that reaches up over its label, the text stays where it was */
.pass__company {
  width: 100%;
  margin-top: -18px;
  padding: 18px 0 2px;
  border: 0;
  border-bottom: 2px dashed var(--ink-soft);
  background: transparent;
  color: var(--ink);
  font: inherit;
  text-transform: uppercase;
  transition: border-color var(--dur-fast) var(--ease-out);
}

.pass__company::placeholder {
  color: var(--ink-soft);
  opacity: 0.8;
}

.pass__company:hover {
  border-bottom-color: var(--ink);
}

.pass__company:focus {
  outline: none;
  border-bottom: 2px solid var(--amber);
}

.pass__company:focus-visible {
  box-shadow: 0 3px 0 var(--ink);
}

.pass__now {
  display: inline-flex;
  align-items: center;
  gap: 0.4em;
}

.pass__now::before {
  content: '';
  width: 0.4em;
  height: 0.4em;
  border-radius: 50%;
  background: var(--amber);
  box-shadow: 0 0 0 2px var(--ink);
}

/* printed bars, not a real code */
.pass__barcode {
  height: 44px;
  margin: 0 var(--space-5) var(--space-5);
  background: repeating-linear-gradient(
    90deg,
    var(--ink) 0 2px,
    transparent 2px 4px,
    var(--ink) 4px 7px,
    transparent 7px 9px,
    var(--ink) 9px 10px,
    transparent 10px 13px
  );
}

.pass__stub {
  display: grid;
  align-content: start;
  gap: var(--space-3);
  padding: var(--space-5);
  /* the perforation */
  border-left: 3px dashed var(--alu-lo);
}

.pass__stub-title {
  color: var(--ink-soft);
  font-family: var(--font-board);
  font-size: 0.75rem;
  font-weight: 700;
  letter-spacing: 0.22em;
  text-transform: uppercase;
}

.pass__email {
  padding-block: 6px;
  color: var(--ink);
  font-family: var(--font-board);
  font-size: 1.25rem;
  font-weight: 800;
  text-decoration: underline;
  text-decoration-thickness: 2px;
  text-underline-offset: 3px;
}

.pass__copy {
  justify-self: start;
  min-height: 40px;
  padding: var(--space-1) var(--space-4);
  border: 0;
  background: var(--board);
  color: var(--amber);
  font-family: var(--font-board);
  font-size: 0.9375rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  cursor: pointer;
  transition: background-color var(--dur-fast) var(--ease-out);
}

.pass__copy:hover {
  background: var(--steel-dark);
}

.pass__copy:active {
  transform: scale(0.97);
}

.pass__links {
  display: grid;
  margin-top: var(--space-2);
  padding: 0;
  list-style: none;
}

.pass__links a {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  gap: 0.45em;
  color: var(--ink);
  font-family: var(--font-board);
  font-size: 1.0625rem;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-decoration: none;
  text-transform: uppercase;
}

.pass__links a::before {
  content: '→';
  color: var(--amber);
  -webkit-text-stroke: 0.5px var(--ink);
}

.pass__links a:hover {
  text-decoration: underline;
  text-decoration-thickness: 2px;
}

/* the gate stamp that lands when the e-mail is copied */
.pass__stamp {
  position: absolute;
  top: 50%;
  left: calc((100% - var(--stub)) / 2);
  padding: var(--space-2) var(--space-4);
  border: 4px solid var(--signal-red);
  color: var(--signal-red);
  font-family: var(--font-board);
  font-size: clamp(1.5rem, 3vw, 2.25rem);
  font-weight: 800;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  white-space: nowrap;
  pointer-events: none;
  translate: -50% -50%;
  rotate: -8deg;
  mix-blend-mode: multiply;
}

.pass__sticker {
  position: absolute;
  right: var(--space-4);
  bottom: var(--space-1);
  display: grid;
  place-items: center;
  align-content: center;
  width: 4.75rem;
  aspect-ratio: 1;
  border: 2px dashed var(--dark-ink);
  border-radius: 50%;
  background: var(--amber);
  box-shadow:
    0 0 0 4px var(--amber),
    0 6px 12px -6px rgb(0 0 0 / 0.5);
  color: var(--dark-ink);
  font-family: var(--font-board);
  font-size: 0.625rem;
  font-weight: 800;
  letter-spacing: 0.14em;
  line-height: 1.1;
  text-transform: uppercase;
  pointer-events: none;
  rotate: 12deg;
}

.pass__sticker b {
  font-size: 1.5rem;
  line-height: 1;
}

.stamp-enter-active {
  transition:
    transform 160ms var(--ease-out),
    opacity 160ms var(--ease-out);
}

.stamp-leave-active {
  transition: opacity 400ms ease;
}

.stamp-enter-from {
  transform: scale(1.5);
  opacity: 0;
}

.stamp-leave-to {
  opacity: 0;
}

/* printed out of a slot, top first, when it scrolls into view */
.pass[data-print='wait'] {
  clip-path: inset(0 0 100% 0);
}

.pass[data-print='print'] {
  animation: print 900ms var(--ease-out) both;
}

@keyframes print {
  from {
    clip-path: inset(0 0 100% 0);
    transform: translateY(-24px);
  }
  to {
    clip-path: inset(0 0 0 0);
    transform: none;
  }
}

@media (max-width: 720px) {
  .pass {
    grid-template-columns: 1fr;
    mask: none;
  }

  .pass__stub {
    border-top: 3px dashed var(--alu-lo);
    border-left: 0;
  }

  .pass__stamp {
    top: 30%;
    left: 50%;
  }
}
</style>
