<script setup lang="ts">
import { t } from '@/i18n'
import { screenSrcset } from '@/utils/screens'

defineProps<{
  image?: string
  /** with no screenshot, the screen shows these lines instead */
  info?: { period: string; text?: string }
  title: string
  x: number
  y: number
}>()
</script>

<template>
  <!-- a station TV hung over the board, showing the project under the pointer -->
  <div class="monitor" :style="{ transform: `translate(${x}px, ${y}px)` }" aria-hidden="true">
    <div class="monitor__set">
      <div class="monitor__screen">
        <img
          v-if="image"
          :src="image"
          :srcset="screenSrcset(image)"
          sizes="360px"
          alt=""
          width="1280"
          height="800"
          class="monitor__image"
        />
        <div v-else-if="info" class="monitor__text">
          <p class="monitor__period">{{ info.period }}</p>
          <p class="monitor__title">{{ title }}</p>
          <p v-if="info.text" class="monitor__note">{{ info.text }}</p>
        </div>
        <span :key="title" class="monitor__static" />
      </div>
      <p class="monitor__label">
        <span class="monitor__lamp" />{{ t('board.onAir') }} · {{ title }}
      </p>
    </div>
  </div>
</template>

<style scoped>
.monitor {
  --w: 360px;
  position: absolute;
  top: 0;
  left: 0;
  z-index: 5;
  width: var(--w);
  pointer-events: none;
  transition: transform 180ms var(--ease-out);
}

/* the set hangs above the row it shows */
.monitor__set {
  translate: 0 calc(-100% - 8px);
}

.monitor__screen {
  position: relative;
  overflow: hidden;
  aspect-ratio: 16 / 10;
  background: #000;
  border: 6px solid var(--steel);
  outline: 6px solid var(--board);
  outline-offset: -12px;
  box-shadow: 0 18px 40px rgb(0 0 0 / 0.45);
  transform-origin: center;
  animation: power-on 220ms var(--ease-out);
}

/* a text screen, like the info channel at a gate */
.monitor__text {
  display: grid;
  align-content: center;
  gap: 6px;
  height: 100%;
  padding: 18px 22px;
  color: var(--amber);
  font-family: var(--font-board);
  text-transform: uppercase;
  text-shadow: 0 0 8px color-mix(in srgb, var(--amber) 55%, transparent);
}

.monitor__period {
  color: var(--letter-dim);
  font-size: 0.8125rem;
  font-weight: 700;
  letter-spacing: 0.16em;
  text-shadow: none;
}

.monitor__title {
  font-size: 1.25rem;
  font-weight: 800;
  letter-spacing: 0.06em;
  line-height: 1.1;
}

.monitor__note {
  color: var(--letter);
  font-family: var(--font-text);
  font-size: 0.9375rem;
  line-height: 1.4;
  text-transform: none;
  text-shadow: none;
}

.monitor__image {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: top;
}

/* scanlines and a darker rim, so it reads as a screen and not a photo */
.monitor__screen::after {
  content: '';
  position: absolute;
  inset: 0;
  background:
    repeating-linear-gradient(to bottom, rgb(0 0 0 / 0.14) 0 1px, transparent 1px 3px),
    radial-gradient(ellipse at center, transparent 60%, rgb(0 0 0 / 0.45));
}

/* a flash of static every time the picture changes */
.monitor__static {
  position: absolute;
  inset: 0;
  z-index: 1;
  background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='100'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='1.2' numOctaves='2'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");
  opacity: 0;
  animation: static 200ms steps(4) both;
}

.monitor__label {
  display: flex;
  align-items: center;
  gap: 0.5em;
  width: fit-content;
  max-width: 100%;
  padding: 4px 10px;
  overflow: hidden;
  background: var(--board);
  color: var(--letter);
  font-family: var(--font-board);
  font-size: 0.8125rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  white-space: nowrap;
  text-overflow: ellipsis;
}

.monitor__lamp {
  flex: none;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--signal-red);
}

@keyframes power-on {
  from {
    transform: scale(0.96, 0.02);
    filter: brightness(3);
  }
  60% {
    transform: scale(1, 1);
    filter: brightness(1.4);
  }
}

@keyframes static {
  0% {
    opacity: 0.9;
    background-position: 0 0;
  }
  50% {
    background-position: 40px 30px;
  }
  100% {
    opacity: 0;
    background-position: 80px 10px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .monitor {
    transition: none;
  }

  .monitor__screen {
    animation: fade 150ms ease-out;
  }

  .monitor__static {
    display: none;
  }
}

@keyframes fade {
  from {
    opacity: 0;
  }
}
</style>
