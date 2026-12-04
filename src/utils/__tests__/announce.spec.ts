import { describe, expect, it } from 'vitest'
import { litByChar, litByTime, spokenLine, wordTimings } from '../announce'

describe('legenda do aviso', () => {
  const words = wordTimings('Atenção, senhores passageiros. Abner Bolandim.')

  it('dá mais tempo a palavras longas e uma pausa depois da pontuação', () => {
    const [, short] = wordTimings('oi tudo')
    const [, long] = wordTimings('passageiros tudo')
    const [, paused] = wordTimings('oi. tudo')
    expect(long!.at).toBeGreaterThan(short!.at)
    expect(paused!.at).toBeGreaterThan(short!.at)
  })

  it('acompanha a voz inglesa, que fala mais rápido', () => {
    const pt = wordTimings('one two three four', 1, 'pt')
    const en = wordTimings('one two three four', 1, 'en')
    expect(en[3]!.at).toBeLessThan(pt[3]!.at)
  })

  it('em inglês, dá ao C# o tempo de "C sharp" e manda a voz falar assim', () => {
    const plain = wordTimings('Baggage: C, React', 1, 'en')
    const sharp = wordTimings('Baggage: C#, React', 1, 'en')
    expect(sharp[2]!.at).toBeGreaterThan(plain[2]!.at)
    expect(sharp[1]!.word).toBe('C#,')
    expect(spokenLine(sharp)).toBe('Baggage: C sharp, React')
  })

  it('acende conforme o tempo, sem acender a última antes da voz acabar', () => {
    expect(litByTime(words, 0)).toBe(1)
    expect(litByTime(words, 60_000)).toBe(words.length - 1)
  })

  it('segue a posição que a voz informa', () => {
    expect(litByChar(words, 0)).toBe(1)
    expect(litByChar(words, words[3]!.start)).toBe(4)
  })
})
