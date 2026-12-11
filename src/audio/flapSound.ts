import { ref } from 'vue'
import { earn } from '@/utils/miles'
import { wearing } from '@/utils/shop'

const STORAGE_KEY = 'sound'

function saved() {
  try {
    return localStorage.getItem(STORAGE_KEY) === 'on'
  } catch {
    return false
  }
}

export const soundOn = ref(saved())

let ctx: AudioContext | undefined
let click: AudioBuffer | undefined
let last = 0
const BURST = 0.5
const QUIET = 0.25
let lastCall = 0
let burstStart = 0
let lastStatic = 0

function ensureAudio() {
  if (typeof AudioContext === 'undefined') return
  ctx ??= new AudioContext()
  if (!click) {
    const length = Math.round(ctx.sampleRate * 0.03)
    click = ctx.createBuffer(1, length, ctx.sampleRate)
    const data = click.getChannelData(0)
    for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length) ** 4
  }
  if (ctx.state === 'suspended') void ctx.resume()
}

export function flapClick() {
  if (!soundOn.value || !ctx || !click || ctx.state !== 'running') return
  const now = ctx.currentTime
  if (now - lastCall > QUIET) burstStart = now
  lastCall = now
  const age = now - burstStart
  if (age > BURST || now - last < 0.03) return
  last = now

  const source = ctx.createBufferSource()
  source.buffer = click
  const tone = ctx.createBiquadFilter()
  tone.type = 'bandpass'
  const old = wearing('clack')
  tone.frequency.value = old ? 650 + Math.random() * 450 : 1800 + Math.random() * 1200
  tone.Q.value = old ? 2.4 : 1.2
  const volume = ctx.createGain()
  volume.gain.value = (old ? 0.13 : 0.08) * (1 - (age / BURST) * 0.7)
  source.connect(tone).connect(volume).connect(ctx.destination)
  source.start(now)
}

export function monitorStatic() {
  if (!soundOn.value || !ctx || !click || ctx.state !== 'running') return
  const now = ctx.currentTime
  if (now - lastStatic < 0.4) return
  lastStatic = now
  const source = ctx.createBufferSource()
  source.buffer = click
  source.loop = true
  const tone = ctx.createBiquadFilter()
  tone.type = 'highpass'
  tone.frequency.value = 3000
  const volume = ctx.createGain()
  volume.gain.setValueAtTime(0.02, now)
  volume.gain.exponentialRampToValueAtTime(0.0001, now + 0.08)
  source.connect(tone).connect(volume).connect(ctx.destination)
  source.start(now)
  source.stop(now + 0.08)
}

export function setSound(on: boolean) {
  soundOn.value = on
  try {
    localStorage.setItem(STORAGE_KEY, on ? 'on' : 'off')
  } catch {}
  if (!on) return
  earn('sound')
  ensureAudio()
  rattle(12)
}

export function scannerBeep() {
  if (!soundOn.value) return
  ensureAudio()
  if (!ctx || ctx.state !== 'running') return
  const now = ctx.currentTime
  const tone = ctx.createOscillator()
  tone.type = 'sine'
  tone.frequency.value = 1320
  const volume = ctx.createGain()
  volume.gain.setValueAtTime(0.0001, now)
  volume.gain.exponentialRampToValueAtTime(0.05, now + 0.01)
  volume.gain.exponentialRampToValueAtTime(0.0001, now + 0.14)
  tone.connect(volume).connect(ctx.destination)
  tone.start(now)
  tone.stop(now + 0.15)
}

export function deniedBuzz() {
  if (!soundOn.value) return
  ensureAudio()
  if (!ctx || ctx.state !== 'running') return
  const now = ctx.currentTime
  for (const at of [now, now + 0.2]) {
    const tone = ctx.createOscillator()
    tone.type = 'square'
    tone.frequency.value = 140
    const volume = ctx.createGain()
    volume.gain.setValueAtTime(0.0001, at)
    volume.gain.exponentialRampToValueAtTime(0.04, at + 0.01)
    volume.gain.setValueAtTime(0.04, at + 0.11)
    volume.gain.exponentialRampToValueAtTime(0.0001, at + 0.14)
    tone.connect(volume).connect(ctx.destination)
    tone.start(at)
    tone.stop(at + 0.15)
  }
}

export function seatbeltDing() {
  if (!soundOn.value) return
  ensureAudio()
  if (!ctx || ctx.state !== 'running') return
  const now = ctx.currentTime
  const tone = ctx.createOscillator()
  tone.type = 'sine'
  tone.frequency.value = 880
  const volume = ctx.createGain()
  volume.gain.setValueAtTime(0.0001, now)
  volume.gain.exponentialRampToValueAtTime(0.06, now + 0.015)
  volume.gain.exponentialRampToValueAtTime(0.0001, now + 1.2)
  tone.connect(volume).connect(ctx.destination)
  tone.start(now)
  tone.stop(now + 1.25)
}

export function stampThud() {
  if (!soundOn.value) return
  ensureAudio()
  if (!ctx || !click || ctx.state !== 'running') return
  const now = ctx.currentTime
  const tone = ctx.createOscillator()
  tone.type = 'sine'
  tone.frequency.setValueAtTime(170, now)
  tone.frequency.exponentialRampToValueAtTime(70, now + 0.08)
  const body = ctx.createGain()
  body.gain.setValueAtTime(0.0001, now)
  body.gain.exponentialRampToValueAtTime(0.14, now + 0.005)
  body.gain.exponentialRampToValueAtTime(0.0001, now + 0.14)
  tone.connect(body).connect(ctx.destination)
  tone.start(now)
  tone.stop(now + 0.15)
  const paper = ctx.createBufferSource()
  paper.buffer = click
  const muffle = ctx.createBiquadFilter()
  muffle.type = 'lowpass'
  muffle.frequency.value = 700
  const volume = ctx.createGain()
  volume.gain.value = 0.12
  paper.connect(muffle).connect(volume).connect(ctx.destination)
  paper.start(now)
}

export function milesPing(upgrade = false) {
  if (!soundOn.value) return
  ensureAudio()
  if (!ctx || ctx.state !== 'running') return
  const now = ctx.currentTime
  const notes = upgrade ? [1046.5, 1318.5, 1568] : [1046.5, 1318.5]
  notes.forEach((pitch, i) => {
    const at = now + i * 0.09
    const tone = ctx!.createOscillator()
    tone.type = 'sine'
    tone.frequency.value = pitch
    const volume = ctx!.createGain()
    volume.gain.setValueAtTime(0.0001, at)
    volume.gain.exponentialRampToValueAtTime(0.04, at + 0.01)
    volume.gain.exponentialRampToValueAtTime(0.0001, at + 0.45)
    tone.connect(volume).connect(ctx!.destination)
    tone.start(at)
    tone.stop(at + 0.5)
  })
}

export function chime() {
  ensureAudio()
  if (!ctx) return 0
  const now = ctx.currentTime
  for (const [i, pitch] of [659.25, 523.25].entries()) {
    const at = now + i * 0.45
    const tone = ctx.createOscillator()
    tone.type = 'sine'
    tone.frequency.value = pitch
    const volume = ctx.createGain()
    volume.gain.setValueAtTime(0.0001, at)
    volume.gain.exponentialRampToValueAtTime(0.08, at + 0.02)
    volume.gain.exponentialRampToValueAtTime(0.0001, at + 0.9)
    tone.connect(volume).connect(ctx.destination)
    tone.start(at)
    tone.stop(at + 0.95)
  }
  return 1100
}

export function rattle(count = 6) {
  if (!soundOn.value) return
  for (let i = 0; i < count; i++) setTimeout(flapClick, 40 + i * 35)
}

if (typeof window !== 'undefined' && soundOn.value) {
  const wake = () => ensureAudio()
  window.addEventListener('pointerdown', wake, { once: true })
  window.addEventListener('keydown', wake, { once: true })
}
