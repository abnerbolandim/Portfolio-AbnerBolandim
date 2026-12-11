<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { useProjectsStore } from '@/stores/projects'
import { lean, onBelt, scrollToShow, tagCode } from '@/utils/belt'
import { screenSrcset } from '@/utils/screens'
import { t, tr } from '@/i18n'

const store = useProjectsStore()
const bags = computed(() => onBelt(store.projects))

const stage = ref<HTMLElement>()
const view = ref<HTMLElement>()
const track = ref<HTMLElement>()
const rollers = ref<HTMLElement>()
const pinned = ref(false)

let undo: (() => void) | undefined
let gone = false

onMounted(async () => {
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? true) return
  const [{ gsap }, { ScrollTrigger }] = await Promise.all([
    import('gsap'),
    import('gsap/ScrollTrigger'),
  ])
  if (gone || !stage.value || !track.value || !view.value) return
  gsap.registerPlugin(ScrollTrigger)

  const travel = () => Math.max(0, track.value!.scrollWidth - view.value!.clientWidth)
  const media = gsap.matchMedia()

  media.add('(min-width: 900px) and (min-height: 700px)', () => {
    if (travel() <= 0) return
    pinned.value = true
    const tilt = gsap.quickTo(track.value!, 'skewX', { duration: 0.5, ease: 'power3.out' })
    let settle: ReturnType<typeof setTimeout> | undefined

    const block = stage.value!.closest<HTMLElement>('section') ?? stage.value!
    const start = () => {
      const top = block.getBoundingClientRect().top + window.scrollY
      const span = stage.value!.getBoundingClientRect().bottom + window.scrollY - top
      return top - Math.max(16, Math.min(96, window.innerHeight - 24 - span))
    }

    const ride = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: block,
        start,
        end: () => `+=${travel()}`,
        pin: block,
        scrub: 0.6,
        invalidateOnRefresh: true,
        onUpdate: (self) => {
          tilt(lean(self.getVelocity()))
          clearTimeout(settle)
          settle = setTimeout(() => tilt(0), 120)
        },
      },
    })
    ride
      .to(track.value!, { x: () => -travel() }, 0)
      .to(rollers.value!, { backgroundPositionX: () => -travel() * 1.6 }, 0)

    const follow = (event: FocusEvent) => {
      const trigger = ride.scrollTrigger
      const card = (event.target as HTMLElement).closest<HTMLElement>('.belt__item')
      if (!trigger || !card) return
      const top = scrollToShow(
        { start: trigger.start, end: trigger.end },
        travel(),
        { left: card.offsetLeft, width: card.offsetWidth },
        view.value!.clientWidth,
      )
      window.scrollTo({ top, behavior: 'instant' })
    }
    track.value!.addEventListener('focusin', follow)

    return () => {
      clearTimeout(settle)
      track.value?.removeEventListener('focusin', follow)
      pinned.value = false
    }
  })

  const refresh = setTimeout(() => ScrollTrigger.refresh(), 600)
  undo = () => {
    clearTimeout(refresh)
    media.revert()
  }
})

onBeforeUnmount(() => {
  gone = true
  undo?.()
})
</script>

<template>
  <div ref="stage" class="belt" :class="{ 'is-pinned': pinned }">
    <p class="belt__sign" aria-hidden="true">
      <span class="belt__number">{{ t('claim.sign') }}</span>
      <span class="belt__hint belt__hint--scroll">{{ t('claim.scroll') }}</span>
      <span class="belt__hint belt__hint--drag">{{ t('claim.drag') }}</span>
      <span class="belt__arrow">→</span>
    </p>
    <div ref="view" class="belt__view">
      <ul ref="track" class="belt__track" :aria-label="t('claim.label')">
        <li
          v-for="(project, i) in bags"
          :key="project.slug"
          class="belt__item"
          :style="{ '--tilt': `${((i % 3) - 1) * 1.4}deg` }"
        >
          <RouterLink :to="`/projetos/${project.slug}`" class="belt__bag">
            <span class="belt__shot">
              <img
                :src="project.image"
                :srcset="screenSrcset(project.image!)"
                sizes="340px"
                width="640"
                height="400"
                alt=""
                loading="lazy"
                decoding="async"
              />
            </span>
            <span class="belt__tag">
              <span class="belt__code" aria-hidden="true">{{ tagCode(project, i) }}</span>
              <strong class="belt__name">{{ tr(project, 'title') }}</strong>
              <span class="belt__tech">{{ project.technologies.slice(0, 3).join(' · ') }}</span>
            </span>
          </RouterLink>
        </li>
      </ul>
      <div ref="rollers" class="belt__rollers" aria-hidden="true" />
    </div>
  </div>
</template>

<style scoped>
.belt {
  display: grid;
  gap: var(--space-3);
  margin-bottom: var(--space-5);
}

.belt__sign {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2) var(--space-4);
  max-width: none;
  margin: 0;
  font-family: var(--font-board);
  font-weight: 800;
  letter-spacing: 0.18em;
  text-transform: uppercase;
}

.belt__number {
  padding: 4px 12px;
  background: var(--amber);
  color: #16171a;
}

.belt__hint {
  color: var(--letter-dim);
  font-size: 0.875rem;
}

.belt__hint--scroll,
.is-pinned .belt__hint--drag {
  display: none;
}

.is-pinned .belt__hint--scroll {
  display: inline;
}

.belt__arrow {
  color: var(--amber);
  font-size: 1.25rem;
}

.belt__view {
  position: relative;
  overflow-x: auto;
  overscroll-behavior-x: contain;
  scroll-snap-type: x mandatory;
  scrollbar-width: none;
  border: 6px solid var(--steel);
  background: var(--board);
}

.belt__view::-webkit-scrollbar {
  display: none;
}

.is-pinned .belt__view {
  overflow: hidden;
  scroll-snap-type: none;
}

.belt__track {
  display: flex;
  gap: var(--space-5);
  width: max-content;
  margin: 0;
  padding: var(--space-5) var(--space-5) var(--space-4);
  list-style: none;
  background: repeating-linear-gradient(90deg, var(--flap) 0 58px, var(--hinge) 58px 61px);
  transform-origin: 50% 100%;
}

.belt__item {
  flex: none;
  width: clamp(230px, 24vw, 340px);
  scroll-snap-align: center;
  rotate: var(--tilt);
}

.belt__bag {
  display: grid;
  border-radius: 10px;
  background: var(--steel);
  box-shadow: 0 10px 0 -4px rgb(0 0 0 / 0.45);
  color: inherit;
  text-decoration: none;
  transition: translate var(--dur-fast) var(--ease-out);
}

@media (hover: hover) and (pointer: fine) {
  .belt__bag:hover {
    translate: 0 -6px;
  }
}

.belt__bag:focus-visible {
  outline: 3px solid var(--amber);
  outline-offset: 4px;
}

.belt__shot {
  display: block;
  overflow: hidden;
  padding: 8px 8px 0;
}

.belt__shot img {
  display: block;
  width: 100%;
  height: auto;
  aspect-ratio: 16 / 10;
  object-fit: cover;
  object-position: top;
  border-radius: 4px 4px 0 0;
}

.belt__tag {
  position: relative;
  display: grid;
  gap: 2px;
  margin: 0 8px 8px;
  padding: var(--space-2) var(--space-3) var(--space-3);
  border-radius: 0 0 6px 6px;
  background: var(--letter);
  color: #16171a;
  font-family: var(--font-board);
}

.belt__tag::before {
  content: '';
  position: absolute;
  top: 10px;
  right: 12px;
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: var(--steel);
}

.belt__code {
  color: #a3271c;
  font-size: 0.8125rem;
  font-weight: 800;
  letter-spacing: 0.2em;
}

.belt__name {
  font-size: 1.125rem;
  font-weight: 800;
  letter-spacing: 0.04em;
  line-height: 1.15;
  text-transform: uppercase;
}

.belt__tech {
  overflow: hidden;
  color: #55534d;
  font-size: 0.875rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-overflow: ellipsis;
  text-transform: uppercase;
  white-space: nowrap;
}

.belt__rollers {
  position: sticky;
  left: 0;
  height: 14px;
  background:
    radial-gradient(circle at 50% 50%, var(--letter-dim) 0 3px, transparent 4px) 0 50% / 24px 14px
      repeat-x,
    var(--hinge);
}
</style>
