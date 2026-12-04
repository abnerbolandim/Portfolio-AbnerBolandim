<script setup lang="ts">
import { flapClick } from '@/audio/flapSound'
import { t } from '@/i18n'
import { earn } from '@/utils/miles'
import { LETTERS, MOTIVES, TAKEN, seatAt, type Seat } from '@/utils/seats'

const seat = defineModel<Seat>()

function pick(row: number, letter: string) {
  seat.value = seatAt(row, letter)
  flapClick()
  earn('seat')
}
</script>

<template>
  <fieldset class="cabin">
    <legend class="cabin__legend">{{ t('seat.legend') }}</legend>
    <p class="cabin__hint">{{ t('seat.hint') }}</p>

    <!-- the nose of the plane points up; each row is one reason to write -->
    <div class="cabin__body">
      <div v-for="(motive, r) in MOTIVES" :key="motive" class="cabin__row">
        <span class="cabin__motive" :id="`seat-row-${r}`">
          <span class="cabin__number">{{ r + 1 }}</span> {{ t(`seat.${motive}`) }}
        </span>
        <span class="cabin__seats">
          <template v-for="(letter, l) in LETTERS" :key="letter">
            <span v-if="l === 2" class="cabin__aisle" aria-hidden="true" />
            <label
              class="seat"
              :class="{
                'is-taken': TAKEN.has(`${r + 1}${letter}`),
                'is-picked': seat?.code === `${r + 1}${letter}`,
              }"
            >
              <input
                type="radio"
                name="seat"
                class="sr-only"
                :value="`${r + 1}${letter}`"
                :checked="seat?.code === `${r + 1}${letter}`"
                :disabled="TAKEN.has(`${r + 1}${letter}`)"
                :aria-describedby="`seat-row-${r}`"
                @change="pick(r, letter)"
              />
              <span class="seat__code">{{ r + 1 }}{{ letter }}</span>
              <span v-if="TAKEN.has(`${r + 1}${letter}`)" class="sr-only">{{
                t('seat.taken')
              }}</span>
            </label>
          </template>
        </span>
      </div>
    </div>

    <p class="cabin__picked" aria-live="polite">
      <template v-if="seat">
        <strong>{{ t('seat.picked', { code: seat.code }) }}</strong>
        {{ t(`seat.${seat.motive}`) }}. {{ t('seat.ready') }}
      </template>
    </p>
  </fieldset>
</template>

<style scoped>
.cabin {
  display: grid;
  gap: var(--space-3);
  min-width: 0;
  margin: 0 0 var(--space-6);
  padding: 0;
  border: 0;
}

.cabin__legend {
  padding: 0;
  font-family: var(--font-board);
  font-size: 1.125rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

.cabin__hint {
  color: var(--ink-soft);
}

/* the fuselage from above: a rounded nose, steel walls, a dark floor */
.cabin__body {
  justify-self: start;
  display: grid;
  gap: var(--space-2);
  max-width: 100%;
  padding: var(--space-8) var(--space-4) var(--space-4);
  background: var(--board);
  border: 6px solid var(--steel);
  border-radius: 48% 48% 14px 14px / 64px 64px 14px 14px;
  box-shadow:
    inset 0 0 0 2px var(--hinge),
    0 24px 48px -24px rgb(22 23 26 / 0.55);
}

.cabin__row {
  display: grid;
  grid-template-columns: 9.5rem auto;
  align-items: center;
  gap: var(--space-3);
}

.cabin__motive {
  color: var(--letter);
  font-family: var(--font-board);
  font-size: 1rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  line-height: 1.15;
  text-transform: uppercase;
}

.cabin__number {
  color: var(--amber);
}

.cabin__seats {
  display: flex;
  gap: 6px;
}

.cabin__aisle {
  width: 18px;
}

/* a seat: a backrest on top, the code on the cushion */
.seat {
  position: relative;
  display: grid;
  place-items: center;
  width: 44px;
  height: 48px;
  border-radius: 8px 8px 5px 5px;
  background: var(--flap);
  box-shadow:
    inset 0 6px 0 var(--steel),
    inset 0 -3px 0 rgb(0 0 0 / 0.35);
  color: var(--letter-dim);
  font-family: var(--font-board);
  font-size: 0.875rem;
  font-weight: 800;
  cursor: pointer;
  transition:
    background-color 160ms var(--ease-out),
    color 160ms var(--ease-out),
    transform 120ms var(--ease-out);
}

.seat__code {
  padding-top: 4px;
}

@media (hover: hover) and (pointer: fine) {
  .seat:not(.is-taken):hover {
    color: var(--letter);
    background: var(--steel-dark);
  }
}

.seat:active:not(.is-taken) {
  transform: scale(0.94);
}

.seat:has(:focus-visible) {
  outline: 3px solid var(--amber);
  outline-offset: 2px;
}

.seat.is-picked {
  background: var(--amber);
  color: var(--dark-ink);
  box-shadow:
    inset 0 6px 0 #c9851a,
    inset 0 -3px 0 rgb(0 0 0 / 0.2);
}

/* someone is already sitting there */
.seat.is-taken {
  cursor: not-allowed;
  opacity: 0.45;
  background:
    linear-gradient(45deg, transparent 46%, var(--letter-dim) 46% 54%, transparent 54%),
    linear-gradient(-45deg, transparent 46%, var(--letter-dim) 46% 54%, transparent 54%),
    var(--flap);
}

.seat.is-taken .seat__code {
  visibility: hidden;
}

.cabin__picked {
  min-height: 1.6em;
  color: var(--ink-soft);
}

.cabin__picked strong {
  color: var(--ink);
  font-family: var(--font-board);
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

@media (max-width: 480px) {
  .cabin__body {
    justify-self: stretch;
    padding-inline: var(--space-3);
  }

  .cabin__row {
    grid-template-columns: minmax(0, 1fr) auto;
    gap: var(--space-2);
  }

  .cabin__motive {
    font-size: 0.875rem;
  }

  .seat {
    width: 40px;
  }

  .cabin__aisle {
    width: 10px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .seat {
    transition: none;
  }
}
</style>
