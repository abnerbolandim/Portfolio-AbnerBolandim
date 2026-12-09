import { ref } from 'vue'
import { en, pt, type Messages } from '@/i18n/messages'
import { lang, t, tr, type Lang } from '@/i18n'
import { projects } from '@/data/projects'
import { profile } from '@/data/profile'
import saved from '@/data/githubActivity.json'
import { activityDays, totalOf } from './activity'
import { suggestProjects } from './suggest'

/** the tower is open; the T key and the footer sign both set it */
export const towerOpen = ref(false)

/** what the page does after the tower answers */
export type TowerAction =
  | { go: string }
  | { open: string }
  | { night: boolean }
  | { sound: boolean }
  | { lang: Lang }
  | { secret: true }
  | { clear: true }
  | { close: true }

export interface TowerReply {
  lines: string[]
  action?: TowerAction
}

// "Trajetória" and "TRAJETORIA" are the same command
const plain = (text: string) =>
  text.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim()

const PLACES: { words: string[]; to: string; label: keyof Messages }[] = [
  { words: ['partidas', 'inicio', 'home', 'departures'], to: '/', label: 'nav.departures' },
  { words: ['projetos', 'projects'], to: '/projetos', label: 'nav.projects' },
  { words: ['trajetoria', 'sobre', 'journey', 'about'], to: '/sobre', label: 'nav.journey' },
  { words: ['contato', 'contact'], to: '/sobre#contato', label: 'nav.contact' },
]

const HELP: [keyof Messages, keyof Messages][] = [
  ['tower.cmd.board', 'tower.do.board'],
  ['tower.cmd.flights', 'tower.do.flights'],
  ['tower.cmd.places', 'tower.do.places'],
  ['tower.cmd.status', 'tower.do.status'],
  ['tower.cmd.cv', 'tower.do.cv'],
  ['tower.cmd.lights', 'tower.do.lights'],
  ['tower.cmd.lang', 'tower.do.lang'],
  ['tower.cmd.clear', 'tower.do.clear'],
]

const FLIGHTS_SHOWN = 6

function board(typed: string): TowerReply {
  if (!typed) return { lines: [t('tower.boardWhere')] }
  const [match] = suggestProjects(typed, projects, 1)
  if (!match) return { lines: [t('tower.noFlight', { typed })] }
  return {
    lines: [t('tower.board', { name: tr(match, 'title') })],
    action: { go: `/projetos/${match.slug}` },
  }
}

/** the tower's answer to one typed line; the page carries out the action */
export function answer(input: string, soundOn: boolean): TowerReply {
  const typed = input.trim()
  const [first = '', ...rest] = plain(typed).split(/\s+/)
  const arg = typed.split(/\s+/).slice(1).join(' ')

  switch (first) {
    case '':
      return { lines: [] }
    case 'ajuda':
    case 'help':
    case '?':
      return { lines: [t('tower.helpTitle'), ...HELP.map(([cmd, does]) => `${t(cmd)} — ${t(does)}`)] }
    case 'embarcar':
    case 'board':
    case 'voar':
    case 'fly':
      return board(arg)
    case 'voos':
    case 'flights': {
      const shown = projects.slice(0, FLIGHTS_SHOWN)
      return {
        lines: [
          t('tower.flights'),
          ...shown.map((p) => `${p.slug.toUpperCase()} — ${tr(p, 'title')}`),
          t('tower.flightsMore', { n: projects.length - shown.length }),
        ],
      }
    }
    case 'status':
      return {
        lines: [
          t('tower.status'),
          t('tower.activity', { n: totalOf(activityDays(saved)) }),
        ],
      }
    case 'cv':
    case 'curriculo':
    case 'resume': {
      const file = profile.cv.find((c) => c.lang.startsWith(lang.value)) ?? profile.cv[0]!
      return { lines: [t('tower.cv')], action: { open: file.href } }
    }
    case 'noite':
    case 'night':
      return { lines: [t('tower.night')], action: { night: true } }
    case 'dia':
    case 'day':
      return { lines: [t('tower.day')], action: { night: false } }
    case 'som':
    case 'sound':
      return {
        lines: [t(soundOn ? 'tower.soundOff' : 'tower.soundOn')],
        action: { sound: !soundOn },
      }
    case 'en':
    case 'english':
    case 'ingles':
      return { lines: [en['tower.langDone']], action: { lang: 'en' } }
    case 'pt':
    case 'portugues':
    case 'portuguese':
      return { lines: [pt['tower.langDone']], action: { lang: 'pt' } }
    case 'limpar':
    case 'clear':
    case 'cls':
      return { lines: [], action: { clear: true } }
    case 'sair':
    case 'fechar':
    case 'exit':
    case 'close':
      return { lines: [], action: { close: true } }
    // a few for the curious, left out of the help on purpose
    case 'abner':
      return { lines: [t('tower.secret')], action: { secret: true } }
    case 'sudo':
      return { lines: [t('tower.sudo')] }
    case 'decolar':
    case 'takeoff':
      return { lines: [t('tower.takeoff')] }
  }

  const place = PLACES.find((p) => p.words.includes(first) && !rest.length)
  if (place) return { lines: [t('tower.go', { place: t(place.label) })], action: { go: place.to } }

  // a project name on its own is close enough to a boarding request
  const [guess] = suggestProjects(typed, projects, 1)
  const lines = [t('tower.unknown', { typed })]
  if (guess) lines.push(t('tower.didYouMean', { slug: guess.slug.toUpperCase() }))
  return { lines }
}
