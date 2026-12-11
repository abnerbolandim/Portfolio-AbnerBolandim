import type { DepartureRow } from '@/components/board/DepartureBoard.vue'
import { t } from '@/i18n'

export const SHIFT = { start: 8, end: 22 }

const hourIn = new Intl.DateTimeFormat('en-US', {
  hour: 'numeric',
  hourCycle: 'h23',
  timeZone: 'America/Sao_Paulo',
})

export function brasiliaHour(now = new Date()) {
  const part = hourIn.formatToParts(now).find((p) => p.type === 'hour')
  return Number(part?.value ?? 12) % 24
}

export const offDuty = (hour: number) => hour < SHIFT.start || hour >= SHIFT.end

const STATUS = {
  day: ['next.boarding', 'next.talk'],
  night: ['next.offDuty', 'next.leaveNote'],
} as const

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
