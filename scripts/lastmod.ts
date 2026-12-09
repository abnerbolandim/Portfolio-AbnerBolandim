// build-time only (runs in vite.config): when each page's content last changed, from git
import { execFileSync } from 'node:child_process'
import { existsSync, readdirSync, readFileSync } from 'node:fs'

export type Git = (args: string[]) => string

const runGit: Git = (args) =>
  execFileSync('git', args, {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'ignore'],
    timeout: 30_000,
  })

/** the newest of the dates (YYYY-MM-DD sorts as text) */
export const newest = (dates: (string | undefined)[]) =>
  dates.filter(Boolean).sort().at(-1) as string | undefined

/**
 * the commit date of the last change to the given paths, or undefined when it can't be
 * trusted: no git, or a shallow clone whose cut-off commit looks like it added everything
 */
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

/** the commits a shallow clone stops at (Vercel clones only the latest few) */
export function shallowCutoffs(git: Git = runGit) {
  try {
    const file = git(['rev-parse', '--git-path', 'shallow']).trim()
    if (!existsSync(file)) return new Set<string>()
    return new Set(readFileSync(file, 'utf8').split(/\s+/).filter(Boolean))
  } catch {
    return new Set<string>()
  }
}

// the repo is public, so its history can be fetched without a login
export const PUBLIC_REPO = 'https://github.com/abnerbolandim/Portfolio-AbnerBolandim.git'

/** a shallow clone fetches the rest of the history; if it can't, dates are skipped */
export function deepen(git: Git = runGit, sources = ['', PUBLIC_REPO]) {
  const shallow = () => {
    try {
      return git(['rev-parse', '--is-shallow-repository']).trim() === 'true'
    } catch {
      return false
    }
  }
  // the build's own remote first, then the public url. a fetch with no remote at all
  // "succeeds" without fetching, so the check runs again after each try
  for (const source of sources) {
    if (!shallow()) return
    try {
      git(['fetch', '--unshallow', '--quiet', ...(source ? [source] : [])])
    } catch {
      // if every try fails, the cut-off check keeps wrong dates out
    }
  }
}

const DATA = 'src/data/'

// what each page shows; template or translation changes don't count as new content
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

/** the project's own block in projects.ts, plus its screenshots and share card */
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

/** path → last content change, for every page in the sitemap */
export function pageDates(slugs: string[], git: Git = runGit) {
  deepen(git)
  const cutoffs = shallowCutoffs(git)
  const dates: Record<string, string | undefined> = {}
  for (const [path, files] of Object.entries(PAGES))
    dates[path] = lastChange(['--', ...files], git, cutoffs)
  for (const slug of slugs) dates[`/projetos/${slug}`] = projectDate(slug, git, cutoffs)
  return dates
}
