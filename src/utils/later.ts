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
  if (typeof requestAnimationFrame === 'undefined') next()
  else requestAnimationFrame(next)
}

export function endBoot() {
  if (!running) booting = false
}
