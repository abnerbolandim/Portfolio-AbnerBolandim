/**
 * timing for the boarding call captions. few voices report which word they are on
 * (phones and Google's voices don't), so each word gets a share of the time from
 * its length, plus a breath after punctuation
 */
const PAUSE: Record<string, number> = { ',': 4, ':': 5, '.': 8, '!': 8, '?': 8 }
/** characters a voice reads per second at normal speed; English voices run quicker */
const CHARS_PER_SECOND = { pt: 14, en: 21 }

/** words a voice says longer than they are written */
const SPOKEN: Record<'pt' | 'en', Record<string, string>> = {
  pt: {},
  en: { 'C#': 'C sharp' },
}

export interface Word {
  /** as shown in the caption */
  word: string
  /** as the voice says it */
  say: string
  /** where it starts in the spoken line, to match the voice's own reports */
  start: number
  /** when the voice should reach it, in ms from the start */
  at: number
}

export function wordTimings(text: string, rate = 1, lang: 'pt' | 'en' = 'pt'): Word[] {
  const msPerChar = 1000 / (CHARS_PER_SECOND[lang] * rate)
  let start = 0
  let weight = 0
  return text.split(' ').map((word) => {
    // "C#," is said as "C sharp,": the timing follows the sound, not the letters
    const bare = word.replace(/[,.:!?]$/, '')
    const say = (SPOKEN[lang][bare] ?? bare) + word.slice(bare.length)
    const item = { word, say, start, at: Math.round(weight * msPerChar) }
    start += say.length + 1
    weight += say.length + 1 + (PAUSE[say[say.length - 1] ?? ''] ?? 0)
    return item
  })
}

/** the line handed to the voice, with each word as it should be said */
export const spokenLine = (words: Word[]) => words.map((w) => w.say).join(' ')

/** how many words are lit after some time, never the last before the voice ends */
export function litByTime(words: Word[], elapsed: number) {
  const reached = words.filter((w) => w.at <= elapsed).length
  return Math.min(reached, words.length - 1)
}

/** how many words are lit once the voice says where it is */
export function litByChar(words: Word[], charIndex: number) {
  return words.filter((w) => w.start <= charIndex).length
}
