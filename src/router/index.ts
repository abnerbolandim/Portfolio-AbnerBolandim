import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '@/views/HomeView.vue'
import { projects } from '@/data/projects'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', name: 'home', component: HomeView, meta: { title: 'Início' } },
    {
      path: '/projetos',
      name: 'projects',
      component: () => import('@/views/ProjectsView.vue'),
      meta: { title: 'Projetos' },
    },
    {
      path: '/projetos/:slug',
      name: 'project-detail',
      component: () => import('@/views/ProjectDetailView.vue'),
      props: true,
      meta: { title: 'Projeto' },
    },
    {
      path: '/sobre',
      name: 'about',
      component: () => import('@/views/AboutView.vue'),
      meta: { title: 'Trajetória' },
    },
    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      component: () => import('@/views/NotFoundView.vue'),
      meta: { title: 'Página não encontrada' },
    },
  ],
  scrollBehavior: (to) => (to.hash ? waitFor(to.hash).then((el) => ({ el })) : { top: 0 }),
})

// the page fades in after the route changes, so the anchor may not exist yet
function waitFor(selector: string, timeout = 1000) {
  return new Promise<string>((resolve) => {
    const start = performance.now()
    const check = () => {
      if (document.querySelector(selector) || performance.now() - start > timeout) {
        resolve(selector)
      } else requestAnimationFrame(check)
    }
    check()
  })
}

router.afterEach((to) => {
  const project = projects.find((p) => p.slug === to.params.slug)
  const title = project?.title ?? (to.meta.title as string | undefined)
  document.title = title ? `${title} | Abner Bolandim` : 'Abner Bolandim'
})

export default router
