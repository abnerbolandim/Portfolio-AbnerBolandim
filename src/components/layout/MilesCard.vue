<script setup lang="ts">
import { computed, nextTick, ref } from 'vue'
import { RouterLink } from 'vue-router'
import SplitFlap from '@/components/board/SplitFlap.vue'
import { flapClick } from '@/audio/flapSound'
import { t } from '@/i18n'
import { FEATS, earned, miles, nextTier, tier, type Feat } from '@/utils/miles'

const dialog = ref<HTMLDialogElement>()
// the contents only exist while it's open, so the page starts up without building them
const shown = ref(false)
const feats = Object.keys(FEATS) as Feat[]

const padded = computed(() => String(miles.value).padStart(4, '0'))
const progress = computed(() => {
  const next = nextTier.value
  return next ? Math.min(100, (miles.value / next.from) * 100) : 100
})

async function open() {
  shown.value = true
  await nextTick()
  dialog.value?.showModal()
  // the browser focuses the close button at the bottom; start at the card instead
  dialog.value?.scrollTo?.(0, 0)
  flapClick()
}
const close = () => dialog.value?.close()
</script>

<template>
  <button type="button" class="miles-sign" aria-haspopup="dialog" @click="open">
    {{ t('miles.open') }}
    <span class="miles-sign__count">{{ padded }}</span>
    <span class="miles-sign__tier" :class="`is-${tier}`">{{ t(`miles.tier.${tier}`) }}</span>
  </button>

  <dialog
    ref="dialog"
    class="miles"
    aria-labelledby="miles-title"
    @click.self="close"
    @close="shown = false"
  >
    <div v-if="shown" class="miles__board">
      <h2 id="miles-title" class="miles__title">{{ t('miles.title') }}</h2>

      <!-- the loyalty card itself, in the colour of its tier -->
      <div class="card" :class="`is-${tier}`">
        <p class="card__member">{{ t('miles.member') }}</p>
        <p class="card__miles">
          <SplitFlap :segments="[{ text: padded, amber: true }]" />
          <span class="card__unit">{{ t('miles.unit') }}</span>
        </p>
        <p class="card__tier">{{ t(`miles.tier.${tier}`) }}</p>
      </div>

      <div class="miles__progress">
        <p>
          {{
            nextTier
              ? t('miles.toNext', {
                  n: nextTier.from - miles,
                  tier: t(`miles.tier.${nextTier.name}`),
                })
              : t('miles.top')
          }}
        </p>
        <span class="miles__bar" :style="{ '--done': `${progress}%` }" aria-hidden="true" />
      </div>

      <section v-if="tier === 'gold'" class="vip">
        <h3 class="vip__title">{{ t('miles.vipTitle') }}</h3>
        <p>{{ t('miles.vipText') }}</p>
        <RouterLink to="/sobre#contato" class="sign sign--amber" @click="close">{{
          t('secret.cta')
        }}</RouterLink>
      </section>

      <h3 class="miles__how">{{ t('miles.howTo') }}</h3>
      <ul class="miles__list">
        <li v-for="feat in feats" :key="feat" :class="{ 'is-done': earned.includes(feat) }">
          <span class="miles__check" aria-hidden="true">{{
            earned.includes(feat) ? '✓' : '·'
          }}</span>
          <!-- the secret stays a secret until it is found -->
          <span class="miles__feat">{{
            feat === 'secret' && !earned.includes(feat)
              ? t('miles.hidden')
              : t(`miles.feat.${feat}`)
          }}</span>
          <span class="miles__pts">+{{ FEATS[feat] }}</span>
        </li>
      </ul>
      <p class="miles__kept">{{ t('miles.kept') }}</p>

      <button type="button" class="miles__close" @click="close">{{ t('keys.close') }}</button>
    </div>
  </dialog>
</template>

<style scoped>
/* the footer sign: miles on flap-like digits and a tier chip */
.miles-sign {
  display: inline-flex;
  align-items: center;
  gap: 0.6em;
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

.miles-sign:hover {
  color: var(--letter);
}

.miles-sign__count {
  color: var(--amber);
  font-variant-numeric: tabular-nums;
}

.miles-sign__tier {
  padding: 1px 6px;
  border: 2px solid currentColor;
  font-size: 0.8125rem;
}

.is-bronze {
  --tier: #c98a55;
}

.is-silver {
  --tier: #c3c8d0;
}

.is-gold {
  --tier: #f2c14e;
}

.miles-sign__tier {
  color: var(--tier);
}

.miles {
  width: min(28rem, calc(100% - 32px));
  max-height: calc(100dvh - 32px);
  margin: auto;
  padding: 0;
  border: 6px solid var(--steel);
  background: var(--board);
  color: var(--letter);
  box-shadow:
    inset 0 0 0 2px #000,
    0 24px 48px -24px rgb(22 23 26 / 0.55);
}

.miles::backdrop {
  background: rgb(22 23 26 / 0.6);
}

.miles[open] {
  animation: miles-in 200ms var(--ease-out);
}

@keyframes miles-in {
  from {
    opacity: 0;
    transform: scale(0.97);
  }
}

.miles__board {
  display: grid;
  gap: var(--space-4);
  padding: var(--space-5);
  font-family: var(--font-board);
  text-transform: uppercase;
}

.miles__title {
  font-size: clamp(1.75rem, 4vw, 2.25rem);
  font-weight: 800;
  letter-spacing: 0.08em;
  line-height: 1;
}

/* a plastic card in the tier's metal, with a sheen across it */
.card {
  display: grid;
  gap: var(--space-2);
  aspect-ratio: 1.75;
  align-content: space-between;
  padding: var(--space-5);
  border-radius: 12px;
  background:
    linear-gradient(115deg, transparent 30%, rgb(255 255 255 / 0.18) 45%, transparent 60%),
    linear-gradient(135deg, var(--tier), color-mix(in srgb, var(--tier) 45%, #16171a));
  color: #16171a;
  box-shadow: 0 12px 24px -12px rgb(0 0 0 / 0.6);
}

.card__member {
  font-size: 0.9375rem;
  font-weight: 700;
  letter-spacing: 0.18em;
}

.card__miles {
  --cell: clamp(26px, 7vw, 40px);
  display: flex;
  align-items: flex-end;
  gap: var(--space-3);
}

.card__unit {
  font-size: 1rem;
  font-weight: 700;
  letter-spacing: 0.14em;
}

.card__tier {
  justify-self: end;
  font-size: 1.5rem;
  font-weight: 800;
  letter-spacing: 0.2em;
}

.miles__progress {
  display: grid;
  gap: var(--space-2);
  font-size: 1rem;
  font-weight: 700;
  letter-spacing: 0.12em;
}

.miles__bar {
  display: block;
  height: 8px;
  background: linear-gradient(90deg, var(--amber) var(--done), var(--flap) 0);
}

.vip {
  display: grid;
  gap: var(--space-3);
  padding: var(--space-4);
  border: 3px double #f2c14e;
  text-transform: none;
}

.vip__title {
  color: #f2c14e;
  font-size: 1.375rem;
  font-weight: 800;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.vip p {
  font-family: var(--font-text);
  letter-spacing: normal;
  font-size: 1rem;
  line-height: 1.5;
}

.vip .sign {
  justify-self: start;
}

.miles__how {
  font-size: 1.125rem;
  font-weight: 800;
  letter-spacing: 0.14em;
}

.miles__list {
  display: grid;
  margin: 0;
  margin-top: calc(var(--space-3) * -1);
  padding: 0;
  list-style: none;
}

.miles__list li {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding-block: 6px;
  border-bottom: 2px solid #000;
  color: var(--letter-dim);
  font-size: 1rem;
  font-weight: 700;
  letter-spacing: 0.1em;
}

.miles__list .is-done {
  color: var(--letter);
}

.miles__check {
  width: 1em;
  color: var(--amber);
  text-align: center;
}

.miles__feat {
  flex: 1;
}

.miles__pts {
  font-variant-numeric: tabular-nums;
}

.is-done .miles__pts {
  color: var(--amber);
}

.miles__kept {
  color: var(--letter-dim);
  font-size: 0.875rem;
  font-weight: 700;
  letter-spacing: 0.12em;
}

.miles__close {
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

.miles__close:hover {
  background: var(--steel-dark);
}

@media (prefers-reduced-motion: reduce) {
  .miles[open] {
    animation-name: miles-fade;
  }
}

@keyframes miles-fade {
  from {
    opacity: 0;
  }
}
</style>
