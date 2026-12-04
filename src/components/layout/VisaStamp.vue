<script setup lang="ts">
/**
 * one passport stamp, drawn in SVG: a round, rectangular or oval frame in ink,
 * with the part of the site, a city from the journey and the moment it was stamped
 */
defineProps<{
  id: string
  kind: 'round' | 'rect' | 'oval'
  ink: string
  label: string
  city: string
  date: string
  time: string
  tag: string
}>()
</script>

<template>
  <svg
    class="visa"
    :class="`visa--${kind}`"
    :viewBox="kind === 'round' ? '0 0 150 150' : '0 0 190 120'"
    :style="{ color: ink }"
    aria-hidden="true"
  >
    <defs>
      <!-- worn ink: the edges wobble and a few spots never took the ink -->
      <filter :id="`ink-${id}`" x="-5%" y="-5%" width="110%" height="110%">
        <feTurbulence
          type="fractalNoise"
          baseFrequency="0.7"
          numOctaves="2"
          seed="3"
          result="wobble"
        />
        <feDisplacementMap in="SourceGraphic" in2="wobble" scale="2.4" result="drawn" />
        <feTurbulence
          type="fractalNoise"
          baseFrequency="0.9"
          numOctaves="1"
          seed="11"
          result="grain"
        />
        <feColorMatrix
          in="grain"
          type="matrix"
          values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -3 2.3"
          result="holes"
        />
        <feComposite in="drawn" in2="holes" operator="in" />
      </filter>
      <path v-if="kind === 'round'" :id="`top-${id}`" d="M 24 75 A 51 51 0 0 1 126 75" />
      <path v-if="kind === 'round'" :id="`bottom-${id}`" d="M 18 75 A 57 57 0 0 0 132 75" />
    </defs>

    <g :filter="`url(#ink-${id})`" fill="currentColor" stroke="currentColor">
      <!-- round: two rings, the part of the site along the top, the city along the bottom -->
      <template v-if="kind === 'round'">
        <circle cx="75" cy="75" r="70" fill="none" stroke-width="4" />
        <circle cx="75" cy="75" r="44" fill="none" stroke-width="1.5" />
        <text class="visa__arc" stroke="none">
          <textPath :href="`#top-${id}`" startOffset="50%" text-anchor="middle">
            {{ label }}
          </textPath>
        </text>
        <text class="visa__arc visa__arc--small" stroke="none">
          <textPath :href="`#bottom-${id}`" startOffset="50%" text-anchor="middle">
            {{ city }}
          </textPath>
        </text>
        <!-- a small plane across the middle -->
        <path
          d="M60 62 l12 -1 l6 -9 h4 l-3 9 l10 -1 l3 -4 h3 l-2 6 l2 6 h-3 l-3 -4 l-10 -1 l3 9 h-4 l-6 -9 l-12 -1 z"
          stroke="none"
        />
        <text x="75" y="86" class="visa__date" text-anchor="middle" stroke="none">{{ date }}</text>
        <text x="75" y="100" class="visa__time" text-anchor="middle" stroke="none">{{ time }}</text>
      </template>

      <!-- rect: a double frame, the tag on a band, the date big in the middle -->
      <template v-else-if="kind === 'rect'">
        <rect x="4" y="4" width="182" height="112" rx="6" fill="none" stroke-width="4" />
        <rect x="12" y="12" width="166" height="96" rx="3" fill="none" stroke-width="1.5" />
        <text x="95" y="34" class="visa__label" text-anchor="middle" stroke="none">
          {{ label }}
        </text>
        <line x1="22" y1="42" x2="168" y2="42" stroke-width="1.5" />
        <text x="95" y="68" class="visa__date visa__date--big" text-anchor="middle" stroke="none">
          {{ date }}
        </text>
        <text x="95" y="84" class="visa__time" text-anchor="middle" stroke="none">
          {{ tag }} · {{ time }}
        </text>
        <text x="95" y="100" class="visa__city" text-anchor="middle" stroke="none">{{ city }}</text>
      </template>

      <!-- oval: an arrival stamp, the arrow pointing in -->
      <template v-else>
        <ellipse cx="95" cy="60" rx="90" ry="55" fill="none" stroke-width="4" />
        <ellipse cx="95" cy="60" rx="80" ry="45" fill="none" stroke-width="1.5" />
        <text x="95" y="38" class="visa__label" text-anchor="middle" stroke="none">
          {{ label }}
        </text>
        <path d="M58 56 h18 v-5 l9 8 l-9 8 v-5 h-18 z" stroke="none" />
        <text x="92" y="64" class="visa__date" text-anchor="start" stroke="none">{{ date }}</text>
        <text x="95" y="82" class="visa__time" text-anchor="middle" stroke="none">
          {{ tag }} · {{ time }}
        </text>
        <text x="95" y="97" class="visa__city" text-anchor="middle" stroke="none">{{ city }}</text>
      </template>
    </g>
  </svg>
</template>

<style scoped>
.visa {
  display: block;
  width: 100%;
  height: auto;
  overflow: visible;
  font-family: var(--font-board);
  text-transform: uppercase;
  /* ink sits into the paper rather than on top of it */
  mix-blend-mode: multiply;
  opacity: 0.88;
}

.visa__arc {
  font-size: 15px;
  font-weight: 800;
  letter-spacing: 0.14em;
}

.visa__arc--small {
  font-size: 10.5px;
  font-weight: 700;
  letter-spacing: 0.1em;
}

.visa__label {
  font-size: 16px;
  font-weight: 800;
  letter-spacing: 0.16em;
}

.visa__date {
  font-size: 13px;
  font-weight: 800;
  letter-spacing: 0.08em;
}

.visa__date--big {
  font-size: 20px;
}

.visa__time {
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.14em;
}

.visa__city {
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.1em;
}
</style>
