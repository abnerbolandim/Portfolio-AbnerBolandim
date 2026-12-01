import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { projects as projectData } from '@/data/projects'
import type { Project, ProjectCategory } from '@/types/project'

/** Store central dos projetos: lista, filtro por categoria e busca por slug. */
export const useProjectsStore = defineStore('projects', () => {
  const projects = ref<Project[]>(projectData)
  const selectedCategory = ref<ProjectCategory | 'all'>('all')

  const filteredProjects = computed(() =>
    selectedCategory.value === 'all'
      ? projects.value
      : projects.value.filter((p) => p.category === selectedCategory.value),
  )

  const featuredProjects = computed(() => projects.value.filter((p) => p.featured))

  /** Categorias que possuem ao menos um projeto (evita filtros vazios). */
  const availableCategories = computed(() => [...new Set(projects.value.map((p) => p.category))])

  function setCategory(category: ProjectCategory | 'all') {
    selectedCategory.value = category
  }

  function getBySlug(slug: string): Project | undefined {
    return projects.value.find((p) => p.slug === slug)
  }

  return {
    projects,
    selectedCategory,
    filteredProjects,
    featuredProjects,
    availableCategories,
    setCategory,
    getBySlug,
  }
})
