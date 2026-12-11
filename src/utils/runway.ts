export function scrollProgress(top: number, height: number, view: number) {
  const room = height - view
  if (room <= 0) return 0
  return Math.min(1, Math.max(0, top / room))
}
