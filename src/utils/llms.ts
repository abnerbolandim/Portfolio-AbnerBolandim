// llms.txt: the site in plain text, for AI assistants that read it instead of running the app.
// Built from the same data as the pages, so it never drifts from them.
// Relative imports only: vite.config loads this before the @ alias exists.
import { profile } from '../data/profile'
import { career, education } from '../data/career'
import { projects } from '../data/projects'
import { certificates } from '../data/certificates'
import { pt } from '../i18n/messages'
import { SITE } from './head'
import { MODES } from './checkin'

const MONTHS = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez']
const month = (ym: string) => `${MONTHS[Number(ym.slice(5, 7)) - 1]} ${ym.slice(0, 4)}`
// a project with no end month was done within its start month
const range = (from: string, to?: string) => (to ? `${month(from)} – ${month(to)}` : month(from))
const label = (key: string) => (pt as Record<string, string>)[key] ?? key

export function llmsText() {
  const jobs = career.filter((s) => !s.school).reverse()

  const lines = [
    `# ${profile.name}`,
    '',
    `> ${profile.role} em ${profile.location}, Brasil. ${profile.headline} Procurando a próxima vaga.`,
    '',
    ...profile.about.flatMap((p) => [p, '']),
    `Site em português, com versão em inglês no botão EN. Currículo em PDF: ${SITE}${profile.cv[0]!.href} (português) e ${SITE}${profile.cv[1]!.href} (inglês).`,
    '',
    // the same answers the recruiter check-in gives on the home page
    '## Disponibilidade',
    '',
    `- ${label('checkin.level')}`,
    ...MODES.map((m) => `- ${label(`checkin.modeYes.${m}`)}`),
    '',
    '## Contato',
    '',
    ...profile.contacts.map((c) => `- ${c.label}: ${c.href.replace(/^mailto:/, '')}`),
    '',
    '## Páginas',
    '',
    `- [Início](${SITE}/): resumo, projetos em destaque e a atividade no GitHub`,
    `- [Projetos](${SITE}/projetos): todos os projetos, com filtros por plataforma`,
    `- [Trajetória](${SITE}/sobre): experiência, formação, competências, certificados e contato`,
    '',
    '## Experiência',
    '',
    ...jobs.map(
      (j) =>
        `- ${range(j.from, j.to)} · ${j.title} · ${j.place}${j.offTech ? ' (fora de TI)' : ''}${j.note ? `. ${j.note}` : ''}`,
    ),
    '',
    '## Formação',
    '',
    ...education.map((c) => `- ${c.period} · ${c.title} · ${c.school} (${label(`course.${c.status}`)})`),
    '',
    '## Competências',
    '',
    ...profile.skills.map((s) => `- ${s.area}: ${s.items.join(', ')}`),
    `- Idiomas: ${profile.languages.map((l) => `${l.name} (${l.level})`).join(', ')}`,
    '',
    '## Projetos',
    '',
    ...projects.map((p) => {
      const facts = [
        label(`context.${p.context}`),
        p.technologies.join(', '),
        label(`status.${p.status}`),
        range(p.startedAt, p.endedAt),
        ...(p.collaborators?.length ? [`com ${p.collaborators.map((c) => c.name).join(', ')}`] : []),
      ]
      return `- [${p.title}](${SITE}/projetos/${p.slug}): ${p.summary} (${facts.join(' · ')})`
    }),
    '',
    '## Certificados',
    '',
    ...certificates.map((c) => `- ${c.title} · ${c.issuer} · ${month(c.issuedAt)}`),
    '',
  ]
  return lines.join('\n')
}
