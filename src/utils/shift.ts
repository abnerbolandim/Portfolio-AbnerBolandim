import type { DepartureRow } from '@/components/board/DepartureBoard.vue'
import { t } from '@/i18n'

/** my working hours, in Brasília time: replies come between these */
export const SHIFT = { start: 8, end: 22 }

const hourIn = new Intl.DateTimeFormat('en-US', {
  hour: 'numeric',
  hourCycle: 'h23',
  timeZone: 'America/Sao_Paulo',
})

/** the hour (0-23) it is right now where I live, wherever the visitor is */
export function brasiliaHour(now = new Date()) {
  const part = hourIn.formatToParts(now).find((p) => p.type === 'hour')
  return Number(part?.value ?? 12) % 24
}

export const offDuty = (hour: number) => hour < SHIFT.start || hour >= SHIFT.end

// by day the row says board now; at night it is closed until the morning shift
const STATUS = {
  day: ['next.boarding', 'next.talk'],
  night: ['next.offDuty', 'next.leaveNote'],
} as const

/** the top row of the departures: the reader's team as the next stop */
export function nextRow(off: boolean, step: 0 | 1): DepartureRow {
  return {
    id: 'next',
    time: off ? `${String(SHIFT.start).padStart(2, '0')}:00` : t('next.time'),
    destination: t('next.destination'),
    detail: off ? t('next.detailNight', { hour: SHIFT.start }) : t('next.detail'),
    place: t('next.place'),
    status: t(STATUS[off ? 'night' : 'day'][step]),
    tone: off ? 'planned' : 'now',
    to: '/sobre#contato',
  }
}
