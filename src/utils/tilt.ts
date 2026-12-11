import { ref } from 'vue'

// how far the phone is tipped, -1 to 1 on each axis, measured from the way it is held:
// the baseline drifts slowly, so whatever grip the visitor settles into reads as flat
export const tilt = ref<{ x: number; y: number }>()
// iPhones only report motion after the visitor allows it from a tap
export const tiltAsk = ref(false)

const RANGE = 20 // degrees of tip for a full lean
const DRIFT = 0.01
let base: { beta: number; gamma: number } | undefined
let listening = false

const clamp = (v: number) => Math.max(-1, Math.min(1, v))

export function readTilt(beta: number, gamma: number) {
  base ??= { beta, gamma }
  base = {
    beta: base.beta + (beta - base.beta) * DRIFT,
    gamma: base.gamma + (gamma - base.gamma) * DRIFT,
  }
  tilt.value = { x: clamp((gamma - base.gamma) / RANGE), y: clamp((beta - base.beta) / RANGE) }
}

function onOrientation(event: DeviceOrientationEvent) {
  if (event.beta == null || event.gamma == null) return
  // motion is arriving, so there is nothing left to ask for
  tiltAsk.value = false
  readTilt(event.beta, event.gamma)
}

function listen() {
  if (listening) return
  listening = true
  addEventListener('deviceorientation', onOrientation)
}

type AskingOrientation = { requestPermission?: () => Promise<'granted' | 'denied'> }
const asking = () =>
  typeof DeviceOrientationEvent === 'undefined'
    ? undefined
    : (DeviceOrientationEvent as unknown as AskingOrientation).requestPermission

// phones only, and never for visitors who asked for less motion. newer Chrome has the
// permission call too but needs no tap, so the button only stays while no motion arrives
export function startTilt() {
  if (typeof DeviceOrientationEvent === 'undefined') return
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
  if (asking()) tiltAsk.value = true
  listen()
}

// called from a tap on the iPhone button
export async function askTilt() {
  const request = asking()
  if (!request) return
  try {
    if ((await request()) === 'granted') listen()
  } catch {
    // refused or not from a tap: the pass simply stays still
  }
  tiltAsk.value = false
}

export function stopTilt() {
  removeEventListener('deviceorientation', onOrientation)
  listening = false
  base = undefined
  tilt.value = undefined
}
