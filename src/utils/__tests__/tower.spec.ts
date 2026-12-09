import { afterEach, describe, expect, it } from 'vitest'
import { answer } from '../tower'
import { setLang } from '@/i18n'

afterEach(() => setLang('pt'))

describe('tower', () => {
  it('lista os comandos na ajuda, nos dois idiomas', () => {
    expect(answer('ajuda', false).lines[0]).toBe('Comandos da torre:')
    expect(answer('AJUDA', false).lines.some((l) => l.startsWith('EMBARCAR'))).toBe(true)
    setLang('en')
    expect(answer('help', false).lines.some((l) => l.startsWith('BOARD'))).toBe(true)
  })

  it('embarca no projeto mais parecido com o que foi digitado', () => {
    expect(answer('embarcar kodapet app', false).action).toEqual({ go: '/projetos/koda-mobile' })
    expect(answer('board spotfy', false).action).toEqual({ go: '/projetos/spotify-clone' })
    expect(answer('embarcar', false).lines[0]).toMatch(/para onde/)
    expect(answer('embarcar xyzw', false).action).toBeUndefined()
  })

  it('vai às páginas pelo nome, com ou sem acento', () => {
    expect(answer('Trajetória', false).action).toEqual({ go: '/sobre' })
    expect(answer('TRAJETORIA', false).action).toEqual({ go: '/sobre' })
    expect(answer('contact', false).action).toEqual({ go: '/sobre#contato' })
  })

  it('troca luz, som e idioma, e responde no idioma novo', () => {
    expect(answer('noite', false).action).toEqual({ night: true })
    expect(answer('som', true).action).toEqual({ sound: false })
    expect(answer('en', false)).toEqual({ lines: ['Switching to English.'], action: { lang: 'en' } })
  })

  it('abre o currículo do idioma atual', () => {
    expect(answer('cv', false).action).toEqual({ open: '/cv/abner-bolandim-cv.pdf' })
    setLang('en')
    expect(answer('cv', false).action).toEqual({ open: '/cv/abner-bolandim-cv-en.pdf' })
  })

  it('não entende o resto, mas sugere um voo quando o nome parece um projeto', () => {
    expect(answer('pizza', false).lines).toEqual(['Não entendi "pizza". Digite AJUDA.'])
    expect(answer('kanban', false).lines[1]).toBe('Quis dizer EMBARCAR KANBAN-JS?')
  })

  it('o status nunca chama a AlfaTrailer de trabalho atual', () => {
    const text = answer('status', false).lines.join(' ')
    expect(text).toMatch(/procurando a próxima vaga/)
    expect(text).not.toMatch(/AlfaTrailer/)
  })
})
