import { beforeEach, describe, expect, it } from 'vitest'
import { DEFAULT_DESCRIPTION, setHead, SITE } from '../head'

const description = () =>
  document.head.querySelector('meta[name="description"]')?.getAttribute('content')
const canonical = () => document.head.querySelector('link[rel="canonical"]')?.getAttribute('href')

beforeEach(() => {
  document.head.innerHTML = ''
})

describe('setHead', () => {
  it('troca título, descrição e endereço canônico da página', () => {
    setHead({ title: 'Projetos', description: 'Todos os projetos.', path: '/projetos' })

    expect(document.title).toBe('Projetos | Abner Bolandim')
    expect(description()).toBe('Todos os projetos.')
    expect(canonical()).toBe(`${SITE}/projetos`)
  })

  it('deixa o nome na frente no título da página inicial', () => {
    setHead({ title: 'Abner Bolandim · Desenvolvedor', path: '/' })

    expect(document.title).toBe('Abner Bolandim · Desenvolvedor')
  })

  it('volta para a descrição padrão e não duplica as tags', () => {
    setHead({ title: 'Projetos', description: 'Todos os projetos.', path: '/projetos' })
    setHead({ path: '/' })

    expect(document.title).toBe('Abner Bolandim')
    expect(description()).toBe(DEFAULT_DESCRIPTION)
    expect(canonical()).toBe(`${SITE}/`)
    expect(document.head.querySelectorAll('meta[name="description"]')).toHaveLength(1)
    expect(document.head.querySelectorAll('link[rel="canonical"]')).toHaveLength(1)
  })
})
