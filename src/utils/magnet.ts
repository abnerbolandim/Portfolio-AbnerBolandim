export const REACH = 70
export const MAX_PULL = 6

interface Box {
  left: number
  top: number
  width: number
  height: number
}

export function gapTo(box: Box, x: number, y: number) {
  const dx = Math.max(box.left - x, 0, x - (box.left + box.width))
  const dy = Math.max(box.top - y, 0, y - (box.top + box.height))
  return Math.hypot(dx, dy)
}

export function pull(box: Box, x: number, y: number): [number, number] {
  const gap = gapTo(box, x, y)
  if (gap >= REACH) return [0, 0]
  const strength = 1 - gap / REACH
  const cx = box.left + box.width / 2
  const cy = box.top + box.height / 2
  const clamp = (v: number) => Math.max(-MAX_PULL, Math.min(MAX_PULL, v))
  return [clamp((x - cx) * 0.2 * strength), clamp((y - cy) * 0.35 * strength)]
}

export function startMagnets(selector = '.sign') {
  let pointer: { x: number; y: number } | undefined
  let frame = 0
  let held: HTMLElement | undefined

  function settle() {
    frame = 0
    let nearest: HTMLElement | undefined
    let box: DOMRect | undefined
    let best = REACH
    if (pointer) {
      for (const el of document.querySelectorAll<HTMLElement>(selector)) {
        const b = el.getBoundingClientRect()
        const gap = gapTo(b, pointer.x, pointer.y)
        if (gap < best) [nearest, box, best] = [el, b, gap]
      }
    }
    if (held && held !== nearest) held.style.translate = ''
    held = nearest
    if (!nearest || !box || !pointer) return
    const [x, y] = pull(box, pointer.x, pointer.y)
    nearest.style.translate = `${x.toFixed(1)}px ${y.toFixed(1)}px`
  }

  function onMove(event: PointerEvent) {
    if (event.pointerType === 'touch') return
    pointer = { x: event.clientX, y: event.clientY }
    frame ||= requestAnimationFrame(settle)
  }

  function onLeave() {
    pointer = undefined
    frame ||= requestAnimationFrame(settle)
  }

  addEventListener('pointermove', onMove, { passive: true })
  document.documentElement.addEventListener('pointerleave', onLeave)
  return () => {
    removeEventListener('pointermove', onMove)
    document.documentElement.removeEventListener('pointerleave', onLeave)
    cancelAnimationFrame(frame)
    if (held) held.style.translate = ''
  }
}
