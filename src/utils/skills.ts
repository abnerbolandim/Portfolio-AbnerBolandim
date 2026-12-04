import type { Project } from '@/types/project'
import type { Stage } from '@/data/career'
import type { Certificate } from '@/data/certificates'

/** what a skill's bag holds: where it shows up in the rest of the site */
export interface BagContents {
  projects: Project[]
  stages: Stage[]
  certificates: Certificate[]
}

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/**
 * the skill as a whole word, so "React" is not found inside "React Native"'s
 * neighbours by accident and "Testes" also finds "Teste"
 */
function wordPattern(skill: string) {
  const body = escape(skill).replace(/s$/i, 's?')
  return new RegExp(`(^|[^\\p{L}#.])${body}(?![\\p{L}#])`, 'iu')
}

// "Vue 3" is still Vue; "React Native" is not React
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
    // certificates filed under "other" share words by chance (social "Redes")
    certificates: data.certificates.filter((c) => c.area !== 'outros' && pattern.test(c.title)),
  }
}

export const bagSize = (bag: BagContents) =>
  bag.projects.length + bag.stages.length + bag.certificates.length
