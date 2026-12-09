import { describe, expect, it } from 'vitest'
import { MOTIVES, TAKEN, mailLink, seatAt } from '../seats'

describe('mapa de assentos', () => {
  it('cada fileira é um motivo', () => {
    expect(seatAt(0, 'A')).toEqual({ code: '1A', motive: 'job' })
    expect(seatAt(1, 'D')).toEqual({ code: '2D', motive: 'chat' })
  })

  it('toda fileira tem assento livre', () => {
    MOTIVES.forEach((_, r) => {
      const free = ['A', 'B', 'C', 'D'].filter((l) => !TAKEN.has(`${r + 1}${l}`))
      expect(free.length).toBeGreaterThan(1)
    })
  })

  it('monta o e-mail sem partes vazias e só põe corpo quando tem', () => {
    expect(mailLink('mailto:a@b.c', ['Contato', '', 'Acme'])).toBe(
      'mailto:a@b.c?subject=Contato%20%C2%B7%20Acme',
    )
    expect(mailLink('mailto:a@b.c', ['Oi'], 'Olá, tudo bem?')).toBe(
      'mailto:a@b.c?subject=Oi&body=Ol%C3%A1%2C%20tudo%20bem%3F',
    )
  })
})
