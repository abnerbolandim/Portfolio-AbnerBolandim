const PAUSE: Record<string, number> = { ',': 4, ':': 5, '.': 8, '!': 8, '?': 8 }
const CHARS_PER_SECOND = { pt: 14, en: 21 }

const SPOKEN: Record<'pt' | 'en', Record<string, string>> = {
  pt: {},
  en: { 'C#': 'C sharp' },
}

export interface Word {
  word: string
  say: string
  start: number
  at: number
}

export function wordTimings(text: string, rate = 1, lang: 'pt' | 'en' = 'pt'): Word[] {
  const msPerChar = 1000 / (CHARS_PER_SECOND[lang] * rate)
  let start = 0
  let weight = 0
  return text.split(' ').map((word) => {
    const bare = word.replace(/[,.:!?]$/, '')
    const say = (SPOKEN[lang][bare] ?? bare) + word.slice(bare.length)
    const item = { word, say, start, at: Math.round(weight * msPerChar) }
    start += say.length + 1
    weight += say.length + 1 + (PAUSE[say[say.length - 1] ?? ''] ?? 0)
    return item
  })
}

export const spokenLine = (words: Word[]) => words.map((w) => w.say).join(' ')

export function litByTime(words: Word[], elapsed: number) {
  const reached = words.filter((w) => w.at <= elapsed).length
  return Math.min(reached, words.length - 1)
}

export function litByChar(words: Word[], charIndex: number) {
  return words.filter((w) => w.start <= charIndex).length
}
