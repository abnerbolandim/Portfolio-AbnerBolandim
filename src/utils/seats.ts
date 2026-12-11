export const MOTIVES = ['job', 'chat'] as const
export type Motive = (typeof MOTIVES)[number]

export const LETTERS = ['A', 'B', 'C', 'D'] as const

export const TAKEN = new Set(['1B', '2D'])

export interface Seat {
  code: string
  motive: Motive
}

export const seatAt = (row: number, letter: string): Seat => ({
  code: `${row + 1}${letter}`,
  motive: MOTIVES[row]!,
})

export function mailLink(address: string, subject: string[], body?: string) {
  const params = [`subject=${encodeURIComponent(subject.filter(Boolean).join(' · '))}`]
  if (body) params.push(`body=${encodeURIComponent(body)}`)
  return `${address}?${params.join('&')}`
}
