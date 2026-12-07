import { describe, expect, it } from 'vitest'
import { llmsText } from '../llms'
import { projects } from '@/data/projects'

describe('llms.txt', () => {
  const text = llmsText()

  it('segue o formato: nome, resumo e as seções', () => {
    expect(text.startsWith('# Abner Bolandim\n\n> ')).toBe(true)
    for (const section of ['Contato', 'Páginas', 'Experiência', 'Formação', 'Competências', 'Projetos', 'Certificados'])
      expect(text).toContain(`\n## ${section}\n`)
  })

  it('lista todo projeto com o link da sua página', () => {
    for (const p of projects)
      expect(text).toContain(`[${p.title}](https://abnerbolandim.vercel.app/projetos/${p.slug})`)
  })

  it('não diz que a AlfaTrailer é o trabalho atual nem traz telefone', () => {
    expect(text).not.toMatch(/atual/i)
    expect(text).not.toMatch(/\+55|\(\d{2}\)\s?9?\d{4}/)
  })
})
