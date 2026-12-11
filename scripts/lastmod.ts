import { execFileSync } from 'node:child_process'
import { existsSync, readdirSync, readFileSync } from 'node:fs'

export type Git = (args: string[]) => string

const runGit: Git = (args) =>
  execFileSync('git', args, {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'ignore'],
    timeout: 30_000,
  })

export const newest = (dates: (string | undefined)[]) =>
  dates.filter(Boolean).sort().at(-1) as string | undefined

export function lastChange(target: string[], git: Git = runGit, cutoffs = shallowCutoffs(git)) {
  try {
    const out = git(['log', '-1', '--format=%H %cs', ...target]).trim()
    if (!out) return undefined
    const [hash, date] = out.split(' ')
    return cutoffs.has(hash!) ? undefined : date
  } catch {
    return undefined
  }
}

export function shallowCutoffs(git: Git = runGit) {
  try {
    const file = git(['rev-parse', '--git-path', 'shallow']).trim()
    if (!existsSync(file)) return new Set<string>()
    return new Set(readFileSync(file, 'utf8').split(/\s+/).filter(Boolean))
  } catch {
    return new Set<string>()
  }
}

export const PUBLIC_REPO = 'https://github.com/abnerbolandim/Portfolio-AbnerBolandim.git'

export function deepen(git: Git = runGit, sources = ['', PUBLIC_REPO]) {
  const shallow = () => {
    try {
      return git(['rev-parse', '--is-shallow-repository']).trim() === 'true'
    } catch {
      return false
    }
  }
  for (const source of sources) {
    if (!shallow()) return
    try {
      git(['fetch', '--unshallow', '--quiet', ...(source ? [source] : [])])
    } catch {}
  }
}

const DATA = 'src/data/'

const PAGES: Record<string, string[]> = {
  '/': [
    'src/views/HomeView.vue',
    `${DATA}career.ts`,
    `${DATA}certificates.ts`,
    `${DATA}profile.ts`,
  ],
  '/projetos': ['src/views/ProjectsView.vue', `${DATA}projects.ts`],
  '/sobre': [
    'src/views/AboutView.vue',
    `${DATA}career.ts`,
    `${DATA}certificates.ts`,
    `${DATA}profile.ts`,
  ],
}

function projectDate(slug: string, git: Git, cutoffs: Set<string>) {
  const block = lastChange(
    ['-L', `/slug: '${slug}',/,/^  },/:${DATA}projects.ts`, '--no-patch'],
    git,
    cutoffs,
  )
  const images = [
    ...(existsSync('public/projetos') ? readdirSync('public/projetos') : [])
      .filter((f) => f === `${slug}.webp` || f.startsWith(`${slug}-`))
      .map((f) => `public/projetos/${f}`),
    `public/og/${slug}.jpg`,
  ].filter((f) => existsSync(f))
  return newest([block, images.length ? lastChange(['--', ...images], git, cutoffs) : undefined])
}

export function pageDates(slugs: string[], git: Git = runGit) {
  deepen(git)
  const cutoffs = shallowCutoffs(git)
  const dates: Record<string, string | undefined> = {}
  for (const [path, files] of Object.entries(PAGES))
    dates[path] = lastChange(['--', ...files], git, cutoffs)
  for (const slug of slugs) dates[`/projetos/${slug}`] = projectDate(slug, git, cutoffs)
  return dates
}
