import { afterEach, describe, expect, it } from 'vitest'
import { cursorTag } from '../cursorTag'

afterEach(() => (document.body.innerHTML = ''))

const pick = (html: string, selector = '#here') => {
  document.body.innerHTML = html
  return cursorTag(document.querySelector(selector))
}

describe('cursorTag', () => {
  it('um link do próprio site embarca', () => {
    expect(pick('<a href="/projetos"><span id="here">Projetos</span></a>')).toBe('cursor.board')
  })

  it('um link para fora ou um PDF abre', () => {
    expect(pick('<a id="here" href="https://github.com/x" target="_blank">GitHub</a>')).toBe(
      'cursor.open',
    )
    expect(pick('<a id="here" href="/cv/cv.pdf">CV</a>')).toBe('cursor.open')
  })

  it('o e-mail escreve', () => {
    expect(pick('<a id="here" href="mailto:a@b.c">e-mail</a>')).toBe('cursor.write')
  })

  it('um botão com nome diz o que faz', () => {
    expect(pick('<button data-cursor="copy"><b id="here">Copiar</b></button>')).toBe(
      'cursor.copy',
    )
  })

  it('o resto da página fica sem etiqueta', () => {
    expect(pick('<p id="here">texto</p>')).toBeUndefined()
    expect(pick('<button id="here">ok</button>')).toBeUndefined()
    expect(cursorTag(null)).toBeUndefined()
  })
})
