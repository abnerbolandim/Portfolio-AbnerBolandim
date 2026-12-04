import type { Project } from '@/types/project'

// "Calculadora-Topografia" → ["calculadora", "topografia"]; accents and case don't matter
const words = (text: string) =>
  text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .split(/[^a-z0-9#]+/)
    .filter((w) => w.length >= 3)

// how many letters to add, remove or change to turn one word into the other
function distance(a: string, b: string) {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i)
  for (let i = 1; i <= a.length; i++) {
    const next = [i]
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1
      next[j] = Math.min(row[j]! + 1, next[j - 1]! + 1, row[j - 1]! + cost)
    }
    row = next
  }
  return row[b.length]!
}

// 1 for the same word, a little less for a typo, more for "spot" inside "spotify"
function likeness(typed: string, word: string) {
  if (word.startsWith(typed) || typed.startsWith(word)) return 0.9
  return 1 - distance(typed, word) / Math.max(typed.length, word.length)
}

/** the projects whose address, title or stack look most like what was typed */
export function suggestProjects(typed: string, projects: Project[], limit = 3) {
  const asked = words(typed).filter((w) => w !== 'projetos')
  if (!asked.length) return []

  return projects
    .map((project) => {
      const own = words(
        [project.slug, project.title, project.en?.title ?? '', ...project.technologies].join(' '),
      )
      const score = asked.reduce((sum, w) => {
        const best = Math.max(0, ...own.map((o) => likeness(w, o)))
        return best >= 0.7 ? sum + best : sum
      }, 0)
      return { project, score }
    })
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((s) => s.project)
}
