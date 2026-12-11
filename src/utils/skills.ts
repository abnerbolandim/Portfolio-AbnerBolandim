import type { Project } from '@/types/project'
import type { Stage } from '@/data/career'
import type { Certificate } from '@/data/certificates'

export interface BagContents {
  projects: Project[]
  stages: Stage[]
  certificates: Certificate[]
}

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

function wordPattern(skill: string) {
  const body = escape(skill).replace(/s$/i, 's?')
  return new RegExp(`(^|[^\\p{L}#.])${body}(?![\\p{L}#])`, 'iu')
}

const bareTech = (tech: string) => tech.replace(/\s+\d+(\.\d+)*$/, '').toLowerCase()

export function bagFor(
  skill: string,
  data: { projects: Project[]; career: Stage[]; certificates: Certificate[] },
): BagContents {
  const name = skill.toLowerCase()
  const pattern = wordPattern(skill)
  return {
    projects: data.projects.filter((p) => p.technologies.some((t) => bareTech(t) === name)),
    stages: data.career.filter((s) => !s.offTech && s.note && pattern.test(s.note)),
    certificates: data.certificates.filter((c) => c.area !== 'outros' && pattern.test(c.title)),
  }
}

export const bagSize = (bag: BagContents) =>
  bag.projects.length + bag.stages.length + bag.certificates.length
