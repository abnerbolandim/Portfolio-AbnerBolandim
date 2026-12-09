import { afterEach, describe, expect, it } from 'vitest'
import { setLang } from '@/i18n'
import { brasiliaHour, nextRow, offDuty } from '../shift'

afterEach(() => setLang('pt'))

describe('escala noturna', () => {
  it('lê a hora de Brasília, seja qual for o fuso do visitante', () => {
    // Brasília is UTC-3 all year (no daylight saving since 2019)
    expect(brasiliaHour(new Date('2026-12-09T01:00:00Z'))).toBe(22)
    expect(brasiliaHour(new Date('2026-12-09T03:00:00Z'))).toBe(0)
    expect(brasiliaHour(new Date('2026-07-01T14:30:00Z'))).toBe(11)
  })

  it('o turno vai das 8h às 22h', () => {
    expect(offDuty(7)).toBe(true)
    expect(offDuty(8)).toBe(false)
    expect(offDuty(21)).toBe(false)
    expect(offDuty(22)).toBe(true)
    expect(offDuty(0)).toBe(true)
  })

  it('de dia a linha chama para embarcar agora', () => {
    const row = nextRow(false, 0)
    expect(row).toMatchObject({
      time: 'Agora',
      status: 'Embarque',
      tone: 'now',
      to: '/sobre#contato',
    })
    expect(nextRow(false, 1).status).toBe('Fale comigo')
  })

  it('à noite a linha diz quando eu volto, sem tirar o contato', () => {
    const row = nextRow(true, 0)
    expect(row).toMatchObject({
      time: '08:00',
      status: 'Fora do turno',
      tone: 'planned',
      to: '/sobre#contato',
    })
    expect(row.detail).toBe('Vaga de dev júnior · respondo a partir das 8h')
    expect(nextRow(true, 1).status).toBe('Deixe recado')

    setLang('en')
    expect(nextRow(true, 0).status).toBe('Off duty')
    expect(nextRow(true, 0).detail).toBe('A junior dev role · replies from 8 am, Brasília time')
  })
})
