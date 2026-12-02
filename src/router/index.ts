import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '@/views/HomeView.vue'
import ProjectsView from '@/views/ProjectsView.vue'
import ProjectDetailView from '@/views/ProjectDetailView.vue'
import AboutView from '@/views/AboutView.vue'
import NotFoundView from '@/views/NotFoundView.vue'
import { projects } from '@/data/projects'
import { setHead } from '@/utils/head'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', name: 'home', component: HomeView, meta: { title: 'Início', partidas: true } },
    {
      path: '/projetos',
      name: 'projects',
      component: ProjectsView,
      meta: {
        title: 'Projetos',
        partidas: true,
        description:
          'Projetos de Abner Bolandim por ano: produtos, sites sob medida e estudos em C#, React, Vue, mobile e Python.',
      },
    },
    {
      path: '/projetos/:slug',
      name: 'project-detail',
      component: ProjectDetailView,
      props: true,
      meta: { title: 'Projeto', partidas: true },
    },
    {
      path: '/sobre',
      name: 'about',
      component: AboutView,
      meta: {
        title: 'Trajetória',
        partidas: true,
        description:
          'Trajetória de Abner Bolandim: experiência, formação, competências, certificados, currículo e contato.',
      },
    },
    {
      path: '/:pathMatch(.*)*',
      name: 'not-found',
      component: NotFoundView,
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
  setHead({
    title: project?.title ?? (to.meta.title as string | undefined),
    description: project?.summary ?? (to.meta.description as string | undefined),
    path: to.path,
  })
})

export default router
