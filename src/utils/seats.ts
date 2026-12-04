/**
 * the seat map on the contact section: each row is a reason to write,
 * and the seat picked fills in the e-mail's subject and first line
 */
export const MOTIVES = ['job', 'intern', 'freela', 'chat'] as const
export type Motive = (typeof MOTIVES)[number]

/** two seats each side of the aisle */
export const LETTERS = ['A', 'B', 'C', 'D'] as const

/** a few seats already taken, so the cabin looks like a real flight */
export const TAKEN = new Set(['1B', '2D', '4A'])

export interface Seat {
  code: string
  motive: Motive
}

export const seatAt = (row: number, letter: string): Seat => ({
  code: `${row + 1}${letter}`,
  motive: MOTIVES[row]!,
})

/** the mailto link: subject from the pieces given, body only when there is one */
export function mailLink(address: string, subject: string[], body?: string) {
  const params = [`subject=${encodeURIComponent(subject.filter(Boolean).join(' · '))}`]
  if (body) params.push(`body=${encodeURIComponent(body)}`)
  return `${address}?${params.join('&')}`
}
