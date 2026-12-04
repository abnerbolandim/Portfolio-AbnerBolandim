/**
 * on the very first load, parts below the fold wait until the top of the page has
 * painted, then come in one per task, so no single task blocks the phone for long.
 * once the site is running, every page renders whole at once, as before
 */
let booting = true
const queue: (() => void)[] = []
let running = false

export const isBooting = () => booting

function next() {
  setTimeout(() => {
    queue.shift()?.()
    if (queue.length) next()
    else {
      running = false
      booting = false
    }
  })
}

export function whenPainted(show: () => void) {
  queue.push(show)
  if (running) return
  running = true
  // a frame first, so the top of the page is painted before anything else is built
  if (typeof requestAnimationFrame === 'undefined') next()
  else requestAnimationFrame(next)
}

/** the boot is over even when the first page had nothing to hold back */
export function endBoot() {
  if (!running) booting = false
}
