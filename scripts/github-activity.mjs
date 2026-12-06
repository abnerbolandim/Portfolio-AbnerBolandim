// Fetches the last 12 months of public GitHub contributions and saves them for the home board.
// It runs before every Vercel build; locally it only runs with --force, so a plain build
// doesn't touch the saved copy. If the service is down, the saved copy stays and the build goes on.
import { readFileSync, writeFileSync } from 'node:fs'

const USER = 'abnerbolandim'
const FILE = new URL('../src/data/githubActivity.json', import.meta.url)

if (!process.env.VERCEL && !process.argv.includes('--force')) process.exit(0)

try {
  const res = await fetch(`https://github-contributions-api.jogruber.de/v4/${USER}?y=last`, {
    signal: AbortSignal.timeout(10_000),
  })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  const { contributions } = await res.json()
  if (!Array.isArray(contributions) || contributions.length < 300) throw new Error('unexpected data')

  // the repo count matches the number on the GitHub profile; if it fails, the saved one stays
  const saved = JSON.parse(readFileSync(FILE, 'utf8'))
  let repos = saved.repos
  try {
    const profile = await fetch(`https://api.github.com/users/${USER}`, {
      headers: { 'User-Agent': 'portfolio-build' },
      signal: AbortSignal.timeout(10_000),
    })
    if (profile.ok) repos = (await profile.json()).public_repos ?? repos
  } catch {}

  // only the counts, one per day from the first date on: small enough to ship with the page
  const data = {
    user: USER,
    updated: new Date().toISOString().slice(0, 10),
    repos,
    from: contributions[0].date,
    counts: contributions.map((day) => day.count),
  }
  writeFileSync(FILE, JSON.stringify(data) + '\n')
  const total = data.counts.reduce((sum, n) => sum + n, 0)
  console.log(`github activity: ${total} contributions since ${data.from}`)
} catch (error) {
  const saved = JSON.parse(readFileSync(FILE, 'utf8'))
  console.warn(`github activity: kept the copy from ${saved.updated} (${error.message})`)
}
