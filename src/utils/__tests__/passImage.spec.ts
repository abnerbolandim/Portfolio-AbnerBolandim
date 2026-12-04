import { describe, expect, it } from 'vitest'
import { drawPass } from '../passImage'

// a stand-in canvas that only remembers the words written on it
function fakeContext() {
  const written: string[] = []
  const noop = () => {}
  const ctx = new Proxy(
    {
      written,
      fillText: (value: string) => written.push(value),
      measureText: () => ({ width: 100 }),
    },
    {
      get: (target, key) => (key in target ? target[key as keyof typeof target] : noop),
      set: () => true,
    },
  )
  return { ctx: ctx as unknown as CanvasRenderingContext2D, written }
}

describe('drawPass', () => {
  it('escreve a empresa do leitor, os contatos e o carimbo no cartão', () => {
    const { ctx, written } = fakeContext()
    drawPass(ctx, {
      title: 'Cartão de embarque',
      code: 'AB 2026',
      fields: [
        { label: 'Passageiro', value: 'Abner Bolandim' },
        { label: 'Para', value: 'Acme' },
      ],
      stubTitle: 'Canhoto',
      contacts: ['contato.abnerbolandim@', 'gmail.com'],
      stamp: 'Embarque confirmado',
    })
    expect(written).toContain('ABNER BOLANDIM')
    expect(written).toContain('ACME')
    expect(written).toContain('gmail.com')
    expect(written).toContain('EMBARQUE CONFIRMADO')
  })
})
