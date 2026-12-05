import { watch } from 'vue'
import { START_LOCATION, createRouter, createWebHistory } from 'vue-router'
import HomeView from '@/views/HomeView.vue'
import ProjectsView from '@/views/ProjectsView.vue'
import ProjectDetailView from '@/views/ProjectDetailView.vue'
import AboutView from '@/views/AboutView.vue'
import NotFoundView from '@/views/NotFoundView.vue'
import { projects } from '@/data/projects'
import { setHead } from '@/utils/head'
import { stamp, stopFor } from '@/utils/passport'
import { lang, t, tr } from '@/i18n'
import { isBooting } from '@/utils/later'
import type { Messages } from '@/i18n/messages'
import type { RouteLocationNormalized } from 'vue-router'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', name: 'home', component: HomeView, meta: { title: 'head.home' } },
    {
      path: '/projetos',
      name: 'projects',
      component: ProjectsView,
      meta: {
        title: 'head.projects',
        description: 'head.projectsDesc',
      },
    },
    {
      path: '/projetos/:slug',
      name: 'project-detail',
      component: ProjectDetailView,
      props: true,
      meta: { title: 'head.project' },
    },
    {
      path: '/sobre',
      name: 'about',
      component: AboutView,
      meta: {
        title: 'head.journey',
        description: 'head.journeyDesc',
      },
    },
    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      component: NotFoundView,
      meta: { title: 'head.missing' },
    },
  ],
  scrollBehavior: (to, from, saved) => {
    if (to.hash) return waitFor(to.hash).then((el) => ({ el, top: marginAbove(el) }))
    if (saved) return saved
    // the first page already opens at the top; scrolling there anyway would make the
    // browser lay the whole page out in the middle of starting up
    if (from === START_LOCATION) return false
    return { top: 0 }
  },
})

// the page fades in after the route changes, so the anchor may not exist yet;
// on the first load the lower sections are still being built, so wait for them too
function waitFor(selector: string, timeout = 3000) {
  return new Promise<string>((resolve) => {
    const start = performance.now()
    const check = () => {
      const ready = document.querySelector(selector) && !isBooting()
      if (ready || performance.now() - start > timeout) {
        resolve(selector)
      } else requestAnimationFrame(check)
    }
    check()
  })
}

// the router scrolls by hand, so it must honour the CSS scroll-margin itself;
// otherwise a docked bar at the top covers the heading it was sent to
function marginAbove(selector: string) {
  const el = document.querySelector(selector)
  return el ? parseFloat(getComputedStyle(el).scrollMarginTop) || 0 : 0
}

// route meta holds dictionary keys, so the tab title follows the chosen language
function applyHead(to: RouteLocationNormalized) {
  const project = projects.find((p) => p.slug === to.params.slug)
  const title = to.meta.title as keyof Messages | undefined
  const description = to.meta.description as keyof Messages | undefined
  setHead({
    title: project ? tr(project, 'title') : title && t(title),
    description: project ? tr(project, 'summary') : t(description ?? 'head.default'),
    path: to.path,
  })
}

router.afterEach(applyHead)

// every real page the visitor opens gets its stamp in the passport
router.afterEach((to, _from, failure) => {
  const stop = stopFor(to.name)
  const missingProject = stop === 'project' && !projects.some((p) => p.slug === to.params.slug)
  if (stop && !failure && !missingProject) stamp(stop)
})
watch(lang, () => applyHead(router.currentRoute.value))

export default router
