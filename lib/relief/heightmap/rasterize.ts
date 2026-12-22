// Draws what the plate presses into the paper, in hero-local coordinates:
// layer 0 is the name (it takes ink), layer 1 the printer's motifs (blind).
// Glyph positions come from the DOM itself, one Range per character, so the
// relief lands exactly on the server-rendered text it replaces.

import { loadPrimaryFace } from './font'

export interface Box {
  x: number
  y: number
  w: number
  h: number
}

export interface ReliefLayers {
  width: number
  height: number
  /** Field pixels per CSS pixel. */
  scale: number
  name: Float32Array
  motifs: Float32Array
  /** The name alone at render resolution, white on black: the ink mask. The
   *  distance field is too coarse for Fraunces hairlines, the relief is not. */
  ink: HTMLCanvasElement
  /** The name's ink box, in CSS px from the hero's top-left corner. */
  nameBox: Box
  fontSize: number
  rasterMs: number
}

/** What a variant draws in layer 1 instead of the printer's marks, in CSS px
 *  from the hero's top-left corner, white on transparent. */
export type WallPainter = (ctx: CanvasRenderingContext2D, info: { width: number; height: number; nameBox: Box; fontSize: number; scale: number }) => void

const segmenter = typeof Intl !== 'undefined' && 'Segmenter' in Intl ? new Intl.Segmenter('vi', { granularity: 'grapheme' }) : null

function graphemes(text: string): { str: string; index: number }[] {
  if (segmenter) return [...segmenter.segment(text)].map((s) => ({ str: s.segment, index: s.index }))
  const out: { str: string; index: number }[] = []
  let i = 0
  for (const ch of text) {
    out.push({ str: ch, index: i })
    i += ch.length
  }
  return out
}

export async function rasterizeHero(hero: HTMLElement, name: HTMLElement, scale: number, inkScale: number, wall?: WallPainter): Promise<ReliefLayers> {
  const cs = getComputedStyle(name)
  const font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`
  const text = name.textContent ?? ''
  await loadPrimaryFace(cs.fontStyle, cs.fontWeight, cs.fontSize, cs.fontFamily, text)

  const t0 = performance.now()
  const heroRect = hero.getBoundingClientRect()
  const width = Math.max(1, Math.round(heroRect.width * scale))
  const height = Math.max(1, Math.round(heroRect.height * scale))
  const fontSize = parseFloat(cs.fontSize)

  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!
  ctx.setTransform(scale, 0, 0, scale, 0, 0)
  ctx.fillStyle = '#fff'
  ctx.strokeStyle = '#fff'
  ctx.font = font
  ctx.textBaseline = 'alphabetic'
  ctx.fontKerning = 'normal'
  // The h1 is lang="vi": fonts may place stacked accents differently for
  // Vietnamese (locl). Canvas text follows it where the browser supports it.
  if ('lang' in ctx) (ctx as unknown as { lang: string }).lang = name.closest('[lang]')?.getAttribute('lang') ?? 'vi'

  // ── Layer 0: the name, glyph by glyph at its DOM position ──
  const glyphs: { str: string; x: number; y: number }[] = []
  const range = document.createRange()
  const box = { l: Infinity, t: Infinity, r: -Infinity, b: -Infinity }
  const walker = document.createTreeWalker(name, NodeFilter.SHOW_TEXT, {
    acceptNode: (n) => (n.parentElement?.closest('.stamp') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
  })
  for (let node = walker.nextNode() as Text | null; node; node = walker.nextNode() as Text | null) {
    const line = node.parentElement?.closest('.line') ?? node.parentElement
    if (!line || !node.data.trim()) continue
    const lineRect = line.getBoundingClientRect()
    const upper = node.data.toLocaleUpperCase('vi')
    const m = ctx.measureText(upper)
    const asc = m.fontBoundingBoxAscent
    const desc = m.fontBoundingBoxDescent
    // CSS centres the font's ascent + descent inside the line box.
    const baseline = lineRect.top - heroRect.top + (lineRect.height - (asc + desc)) / 2 + asc
    for (const g of graphemes(node.data)) {
      if (!g.str.trim()) continue
      range.setStart(node, g.index)
      range.setEnd(node, g.index + g.str.length)
      const r = range.getBoundingClientRect()
      const x = r.left - heroRect.left
      const str = g.str.toLocaleUpperCase('vi')
      ctx.fillText(str, x, baseline)
      glyphs.push({ str, x, y: baseline })
      box.l = Math.min(box.l, x)
      box.r = Math.max(box.r, r.right - heroRect.left)
      box.t = Math.min(box.t, baseline - fontSize * 0.74)
      box.b = Math.max(box.b, baseline)
    }
  }
  const nameBox = { x: box.l, y: box.t, w: box.r - box.l, h: box.b - box.t }
  const nameLayer = readCoverage(ctx, width, height)

  const ink = document.createElement('canvas')
  ink.width = Math.max(1, Math.round(heroRect.width * inkScale))
  ink.height = Math.max(1, Math.round(heroRect.height * inkScale))
  const ictx = ink.getContext('2d')!
  ictx.fillStyle = '#000'
  ictx.fillRect(0, 0, ink.width, ink.height)
  ictx.setTransform(inkScale, 0, 0, inkScale, 0, 0)
  ictx.fillStyle = '#fff'
  ictx.font = font
  ictx.textBaseline = 'alphabetic'
  ictx.fontKerning = 'normal'
  if ('lang' in ictx) (ictx as unknown as { lang: string }).lang = (ctx as unknown as { lang?: string }).lang ?? 'vi'
  for (const g of glyphs) ictx.fillText(g.str, g.x, g.y)

  // ── Layer 1: printer's marks and gouge cuts around the plate ──
  ctx.clearRect(0, 0, width / scale, height / scale)
  if (wall) {
    ctx.save()
    wall(ctx, { width: heroRect.width, height: heroRect.height, nameBox, fontSize, scale })
    ctx.restore()
  } else drawMotifs(ctx, name, heroRect, nameBox, fontSize)
  const motifLayer = readCoverage(ctx, width, height)

  return { width, height, scale, name: nameLayer, motifs: motifLayer, ink, nameBox, fontSize, rasterMs: performance.now() - t0 }
}

function readCoverage(ctx: CanvasRenderingContext2D, width: number, height: number): Float32Array {
  const { data } = ctx.getImageData(0, 0, width, height)
  const out = new Float32Array(width * height)
  for (let i = 0; i < out.length; i++) out[i] = data[i * 4 + 3] / 255
  return out
}

/**
 * Original marks in the spirit of a woodblock print (ART_DIRECTION §4): crop
 * marks at the corners of the plate, one registration target, and a few gouge
 * cuts in the space the shorter second line leaves. No figure, nothing copied.
 */
function drawMotifs(ctx: CanvasRenderingContext2D, name: HTMLElement, heroRect: DOMRect, nb: Box, fs: number) {
  const pad = fs * 0.2
  const arm = Math.max(14, fs * 0.16)
  const stroke = Math.max(2, fs * 0.011)
  const l = nb.x - pad
  const r = nb.x + nb.w + pad
  const t = nb.y - pad
  const b = nb.y + nb.h + pad

  ctx.lineWidth = stroke
  ctx.lineCap = 'butt'
  const crop = (x: number, y: number, dx: number, dy: number) => {
    ctx.beginPath()
    ctx.moveTo(x + dx * arm, y)
    ctx.lineTo(x, y)
    ctx.lineTo(x, y + dy * arm)
    ctx.stroke()
  }
  crop(l, t, 1, 1)
  crop(r, t, -1, 1)
  crop(l, b, 1, -1)
  crop(r, b, -1, -1)

  // Registration target above the plate, centred on it.
  const cx = nb.x + nb.w / 2
  const cy = t - arm * 0.9
  const rad = arm * 0.42
  if (cy - rad > 8) {
    ctx.beginPath()
    ctx.arc(cx, cy, rad, 0, Math.PI * 2)
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(cx - rad * 1.7, cy)
    ctx.lineTo(cx + rad * 1.7, cy)
    ctx.moveTo(cx, cy - rad * 1.7)
    ctx.lineTo(cx, cy + rad * 1.7)
    ctx.stroke()
  }

  // Gouge cuts: tapered, slightly curved strokes, like a V-tool pushed into
  // the block, filling the gap to the right of the last line.
  const lines = name.querySelectorAll<HTMLElement>('.line')
  const last = lines[lines.length - 1]
  if (!last) return
  const lastRect = last.getBoundingClientRect()
  const stamp = last.querySelector('.stamp')?.getBoundingClientRect()
  const startX = Math.max(lastRect.right, stamp ? stamp.right : 0) - heroRect.left + fs * 0.35
  const endX = nb.x + nb.w
  const span = endX - startX
  if (span < fs * 0.6) return
  const midY = lastRect.top - heroRect.top + lastRect.height * 0.52
  const cuts = Math.min(7, Math.floor(span / (fs * 0.14)))
  const gap = span / cuts
  for (let i = 0; i < cuts; i++) {
    // Deterministic irregularity: no two cuts quite the same.
    const jitter = Math.sin(i * 12.9898) * 0.5 + 0.5
    const len = fs * (0.28 + 0.22 * jitter)
    const x = startX + gap * (i + 0.5)
    const w = fs * (0.022 + 0.012 * jitter)
    const lean = fs * 0.05 * (jitter - 0.5)
    ctx.beginPath()
    ctx.moveTo(x, midY - len / 2)
    ctx.quadraticCurveTo(x + w + lean, midY, x + lean * 0.4, midY + len / 2)
    ctx.quadraticCurveTo(x - w + lean, midY, x, midY - len / 2)
    ctx.fill()
  }
}
