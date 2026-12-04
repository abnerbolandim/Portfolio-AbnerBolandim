/**
 * the boarding pass drawn as a picture to save or share: the same paper, band and stub
 * as the one on the page, with whatever company the reader wrote on it
 */
export interface PassText {
  title: string
  code: string
  fields: { label: string; value: string }[]
  stubTitle: string
  contacts: string[]
  stamp: string
}

export const WIDTH = 1200
export const HEIGHT = 500
const STUB = 900

const PAPER = '#f2f0ea'
const INK = '#16171a'
const INK_SOFT = '#464a50'
const AMBER = '#f5a623'
const RED = '#e0574a'
const BOARD = "'Barlow Condensed', 'Arial Narrow', sans-serif"

/** the fonts must be ready, or the picture falls back to a plain face */
export async function loadFonts() {
  if (!document.fonts) return
  await Promise.all(
    ['700 16px', '800 32px'].map((spec) =>
      document.fonts.load(`${spec} 'Barlow Condensed'`).catch(() => []),
    ),
  )
}

function spaced(ctx: CanvasRenderingContext2D, px: number) {
  // letter spacing is newer canvas; without it the text is just tighter
  if ('letterSpacing' in ctx) ctx.letterSpacing = `${px}px`
}

function text(
  ctx: CanvasRenderingContext2D,
  value: string,
  x: number,
  y: number,
  font: string,
  color: string,
  spacing = 0,
  maxWidth?: number,
) {
  ctx.font = `${font} ${BOARD}`
  ctx.fillStyle = color
  spaced(ctx, spacing)
  ctx.fillText(value, x, y, maxWidth)
}

/** printed bars from the words on the pass, so each company gets its own code */
function barcode(ctx: CanvasRenderingContext2D, seed: string, x: number, y: number, w: number) {
  let hash = 7
  for (const ch of seed) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0
  ctx.fillStyle = INK
  for (let at = x; at < x + w;) {
    hash = (hash * 1103515245 + 12345) >>> 0
    const bar = 2 + (hash % 4)
    ctx.fillRect(at, y, bar, 44)
    at += bar + 2 + ((hash >> 8) % 4)
  }
}

export function drawPass(ctx: CanvasRenderingContext2D, pass: PassText) {
  ctx.textBaseline = 'alphabetic'
  ctx.fillStyle = PAPER
  ctx.fillRect(0, 0, WIDTH, HEIGHT)

  // the amber band across the body
  ctx.fillStyle = AMBER
  ctx.fillRect(0, 0, STUB, 64)
  text(ctx, pass.title.toUpperCase(), 40, 42, '800 24px', INK, 5)
  ctx.textAlign = 'right'
  text(ctx, pass.code, STUB - 40, 42, '800 24px', INK, 5)
  ctx.textAlign = 'left'

  // passenger on its own line, then the rest two by two
  const [passenger, ...rest] = pass.fields
  text(ctx, passenger!.label.toUpperCase(), 40, 104, '700 16px', INK_SOFT, 4)
  text(ctx, passenger!.value.toUpperCase(), 40, 164, '800 60px', INK, 1, STUB - 80)
  rest.forEach((field, i) => {
    const wide = i === rest.length - 1
    const x = wide || i % 2 === 0 ? 40 : 470
    const y = 214 + Math.floor(i / 2) * 82
    text(ctx, field.label.toUpperCase(), x, y, '700 16px', INK_SOFT, 4)
    text(ctx, field.value.toUpperCase(), x, y + 40, '800 34px', INK, 1, wide ? STUB - 80 : 400)
  })
  const seed = pass.fields.map((f) => f.value).join('|')
  barcode(ctx, seed, 40, HEIGHT - 66, 440)

  // the perforation and the stub
  ctx.strokeStyle = '#b3b7bd'
  ctx.lineWidth = 3
  ctx.setLineDash([10, 8])
  ctx.beginPath()
  ctx.moveTo(STUB, 24)
  ctx.lineTo(STUB, HEIGHT - 24)
  ctx.stroke()
  ctx.setLineDash([])

  text(ctx, pass.stubTitle.toUpperCase(), STUB + 34, 104, '700 16px', INK_SOFT, 4, 240)
  pass.contacts.forEach((line, i) => {
    text(ctx, line, STUB + 34, 152 + i * 40, i < 2 ? '800 26px' : '700 22px', INK, 0, 240)
  })

  // the stub keeps its own short code, as a torn-off stub does
  barcode(ctx, seed + 'stub', STUB + 34, HEIGHT - 66, 230)

  // the gate stamp, set at an angle in the empty corner
  ctx.save()
  ctx.translate(690, 432)
  ctx.rotate((-8 * Math.PI) / 180)
  ctx.font = `800 26px ${BOARD}`
  spaced(ctx, 4)
  const label = pass.stamp.toUpperCase()
  const w = ctx.measureText(label).width + 40
  ctx.strokeStyle = RED
  ctx.lineWidth = 5
  ctx.strokeRect(-w / 2, -27, w, 54)
  ctx.fillStyle = RED
  ctx.textAlign = 'center'
  ctx.fillText(label, 0, 10)
  ctx.restore()

  // the two notches where the stub tears off
  ctx.globalCompositeOperation = 'destination-out'
  for (const y of [0, HEIGHT]) {
    ctx.beginPath()
    ctx.arc(STUB, y, 20, 0, Math.PI * 2)
    ctx.fill()
  }
  ctx.globalCompositeOperation = 'source-over'
}

/** a PNG of the pass at twice the size, sharp on any screen */
export async function passPicture(pass: PassText): Promise<Blob | null> {
  await loadFonts()
  const canvas = document.createElement('canvas')
  canvas.width = WIDTH * 2
  canvas.height = HEIGHT * 2
  const ctx = canvas.getContext('2d')
  if (!ctx) return null
  ctx.scale(2, 2)
  drawPass(ctx, pass)
  return new Promise((resolve) => canvas.toBlob(resolve, 'image/png'))
}
