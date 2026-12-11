import { ref } from 'vue'

export const tilt = ref<{ x: number; y: number }>()
export const tiltAsk = ref(false)

const RANGE = 20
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

export function startTilt() {
  if (typeof DeviceOrientationEvent === 'undefined') return
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
  if (asking()) tiltAsk.value = true
  listen()
}

export async function askTilt() {
  const request = asking()
  if (!request) return
  try {
    if ((await request()) === 'granted') listen()
  } catch {}
  tiltAsk.value = false
}

export function stopTilt() {
  removeEventListener('deviceorientation', onOrientation)
  listening = false
  base = undefined
  tilt.value = undefined
}
