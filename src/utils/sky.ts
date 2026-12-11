// the sky through the terminal windows follows the visitor's own clock
export type Sky = 'dawn' | 'day' | 'dusk' | 'night'

export function skyAt(hour: number): Sky {
  if (hour >= 5 && hour < 7) return 'dawn'
  if (hour >= 7 && hour < 17) return 'day'
  if (hour >= 17 && hour < 20) return 'dusk'
  return 'night'
}
