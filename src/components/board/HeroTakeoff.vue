<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { SHAPE } from '@/utils/plane'
import { LAMPS, lampsLitAt } from '@/utils/takeoff'

const emit = defineEmits<{ roll: [] }>()

const strip = ref<HTMLElement>()
const plane = ref<SVGSVGElement>()
const shadow = ref<SVGSVGElement>()
const lit = ref(0)

let undo: (() => void) | undefined
let gone = false

onMounted(async () => {
  const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? true
  if (still) {
    lit.value = LAMPS
    return
  }
  const [{ gsap }, { ScrollTrigger }] = await Promise.all([
    import('gsap'),
    import('gsap/ScrollTrigger'),
  ])
  if (gone || !strip.value) return
  gsap.registerPlugin(ScrollTrigger)

  const hero = strip.value.closest<HTMLElement>('.hero') ?? strip.value
  const width = () => strip.value?.clientWidth ?? 0
  const bottomOf = (el: HTMLElement) => el.getBoundingClientRect().bottom + window.scrollY
  const media = gsap.matchMedia()
  let rolled = false

  const flight = (pinned: boolean) => {
    const timeline = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: pinned ? hero : strip.value,
        start: pinned ? () => Math.max(0, bottomOf(strip.value!) - window.innerHeight + 40) : 'top 85%',
        end: pinned ? '+=650' : 'top 10%',
        pin: pinned ? hero : false,
        scrub: 0.6,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          lit.value = lampsLitAt(self.progress)
          if (!rolled && self.progress > 0.05) {
            rolled = true
            emit('roll')
          }
        },
      },
    })
    timeline
      .to([plane.value, shadow.value], { x: () => width() * 0.6, duration: 0.6, ease: 'power2.in' }, 0.1)
      .to(plane.value!, { scale: 2.1, y: -46, duration: 0.3, ease: 'power1.in' }, 0.62)
      .to(shadow.value!, { x: () => width() * 0.78, y: 26, opacity: 0, duration: 0.3 }, 0.62)
      .to(plane.value!, { x: () => width() + 160, y: -120, opacity: 0, duration: 0.18, ease: 'power1.in' }, 0.82)
    return timeline
  }

  media.add('(min-width: 900px) and (min-height: 700px)', () => {
    flight(true)
  })
  media.add('(max-width: 899.98px), (max-height: 699.98px)', () => {
    flight(false)
  })

  const settle = setTimeout(() => ScrollTrigger.refresh(), 600)
  undo = () => {
    clearTimeout(settle)
    media.revert()
  }
})

onBeforeUnmount(() => {
  gone = true
  undo?.()
})
</script>

<template>
  <div ref="strip" class="takeoff" aria-hidden="true">
    <div class="takeoff__runway">
      <span class="takeoff__keys" />
      <span class="takeoff__number">09</span>
      <span class="takeoff__line" />
      <span class="takeoff__lamps takeoff__lamps--top">
        <span v-for="i in LAMPS" :key="i" class="takeoff__lamp" :class="{ 'is-lit': i <= lit }" />
      </span>
      <span class="takeoff__lamps takeoff__lamps--bottom">
        <span v-for="i in LAMPS" :key="i" class="takeoff__lamp" :class="{ 'is-lit': i <= lit }" />
      </span>
    </div>
    <svg ref="shadow" class="takeoff__plane takeoff__plane--shadow" viewBox="-12 -10 24 20">
      <path :d="SHAPE" />
    </svg>
    <svg ref="plane" class="takeoff__plane" viewBox="-12 -10 24 20">
      <path :d="SHAPE" />
    </svg>
  </div>
</template>

<style scoped>
.takeoff {
  position: relative;
  height: 112px;
  margin-top: var(--space-6);
  overflow-x: clip;
  overflow-y: visible;
}

.takeoff__runway {
  position: absolute;
  inset: 14px 0;
  background:
    repeating-linear-gradient(90deg, rgb(255 255 255 / 0.025) 0 2px, transparent 2px 9px),
    #2a2c30;
  border-block: 3px solid #e9e6dc;
}

.takeoff__keys {
  position: absolute;
  top: 12px;
  bottom: 12px;
  left: 14px;
  width: 42px;
  background: repeating-linear-gradient(#e9e6dc 0 5px, transparent 5px 10px);
}

.takeoff__number {
  position: absolute;
  top: 50%;
  left: 66px;
  color: #e9e6dc;
  font-family: var(--font-board);
  font-size: 1.5rem;
  font-weight: 700;
  line-height: 1;
  rotate: -90deg;
  translate: 0 -50%;
}

.takeoff__line {
  position: absolute;
  top: calc(50% - 2px);
  right: 24px;
  left: 190px;
  height: 4px;
  background: repeating-linear-gradient(90deg, #e9e6dc 0 34px, transparent 34px 60px);
}

.takeoff__lamps {
  position: absolute;
  right: 0;
  left: 0;
  display: flex;
  justify-content: space-between;
  padding-inline: 6px;
}

.takeoff__lamps--top {
  top: -6px;
}

.takeoff__lamps--bottom {
  bottom: -6px;
}

.takeoff__lamp {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--lamp-off);
  transition:
    background-color 160ms var(--ease-out),
    box-shadow 160ms var(--ease-out);
}

.takeoff__lamp.is-lit {
  background: var(--amber);
  box-shadow: 0 0 10px 2px rgb(245 166 35 / 0.55);
}

.takeoff__plane {
  position: absolute;
  top: calc(50% - 32px);
  left: 100px;
  width: 78px;
  height: 64px;
  fill: #f2f0ea;
  filter: drop-shadow(0 1px 0 rgb(0 0 0 / 0.4));
  will-change: transform;
}

.takeoff__plane--shadow {
  fill: rgb(0 0 0 / 0.45);
  filter: blur(1.5px);
  translate: 8px 10px;
}

@media (max-width: 720px) {
  .takeoff {
    height: 88px;
  }

  .takeoff__plane {
    top: calc(50% - 24px);
    left: 76px;
    width: 58px;
    height: 48px;
  }

  .takeoff__keys {
    width: 30px;
  }

  .takeoff__number {
    left: 50px;
    font-size: 1.125rem;
  }

  .takeoff__line {
    left: 142px;
  }
}

@media print {
  .takeoff {
    display: none;
  }
}
</style>
