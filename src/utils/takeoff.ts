export const LAMPS = 14

export function lampsLitAt(progress: number) {
  const share = Math.min(Math.max(progress / 0.3, 0), 1)
  return Math.round(share * LAMPS)
}
