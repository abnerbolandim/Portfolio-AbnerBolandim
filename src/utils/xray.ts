/**
 * airport scanners colour things by what they are made of:
 * orange for organic, blue for metal, green for everything else.
 * here: languages, frameworks, and data or infrastructure
 */
export type Material = 'lang' | 'frame' | 'infra'

const LANGS = [
  'javascript',
  'typescript',
  'c#',
  'python',
  'dart',
  'html',
  'css',
  'php',
  'java',
  'sql',
]
const INFRA = [
  'postgres',
  'mysql',
  'sqlite',
  'mongo',
  'redis',
  'prisma',
  'firebase',
  'supabase',
  'docker',
  'kubernetes',
  'posthog',
  'aws',
  'azure',
  'vercel',
]

export function materialOf(tech: string): Material {
  const name = tech.toLowerCase()
  if (LANGS.includes(name)) return 'lang'
  if (INFRA.some((word) => name.includes(word))) return 'infra'
  return 'frame'
}
