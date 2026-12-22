import { createProgram, drawFullscreen, FULLSCREEN_VS, type GL, type Program } from '@/lib/relief/engine/gl'
import { Spring } from '@/lib/relief/spring'
import type { Stage, StageFrame, View } from '@/lib/stage/stage'
import { BACKSTAGE_EVENT } from '@/lib/backstage'
import { proofPrint, spring as presets } from '@/lib/motion'
import { clampLength, coverUv } from './geometry'
import { parallaxFor, type Parallax } from './parallax'
import { PRINT_FS } from './shader'
import { settled } from '@/lib/handoff'

// The Proofs on the stage (D-038). Each card with a photo gets a print view
// over its media box; a card without one (Our Future, for now) gets a bare
// view that only carries its parallax. Both move their card in `step`, before
// the stage reads the box's rect, so the DOM and the picture move together.
// The photo's pan inside its box (lib/proofs/parallax.ts) reaches the shader
// as uPan, so the print and the DOM photo are cropped alike.

/** Largest texture side for a photo, px. */
const MAX_TEXTURE = 2048

/** Proofs already printed in this tab: coming back shows the photo. */
const printed = new Set<string>()

function rgb(value: string): [number, number, number] {
  const n = parseInt(value.trim().replace('#', ''), 16)
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]
}

const programs = new WeakMap<GL, Promise<Program>>()

function printProgram(ctx: GL): Promise<Program> {
  let p = programs.get(ctx)
  if (!p) {
    p = createProgram(ctx, FULLSCREEN_VS, PRINT_FS)
    programs.set(ctx, p)
  }
  return p
}

export interface ProofCard {
  card: HTMLElement
  /** The media box (MediaPlane's `data-plane`), or null for a card without a photo. */
  box: HTMLElement | null
  slug: string
}

export interface ProofsOptions {
  /** Cards sit on the wall (wide screens): parallax and hover. */
  wall: boolean
  /** Fine pointer: the plates react to it. */
  hover: boolean
}

/** Adds the Proofs to the stage; the returned function takes them off. */
export async function mountProofs(stage: Stage, cards: ProofCard[], o: ProofsOptions): Promise<() => void> {
  const program = await printProgram(stage.ctx)
  const removers: (() => void)[] = []
  let disposed = false
  for (const c of cards) {
    if (disposed) break
    const parallax = parallaxFor(c.card, o.wall)
    if (!c.box) {
      removers.push(stage.add({ el: c.card, scroll: true, step: () => (parallax.apply(), false), draw: () => false }))
      continue
    }
    removers.push(printView(stage, program, c, parallax, o))
  }
  return () => {
    disposed = true
    for (const r of removers) r()
  }
}

function printView(stage: Stage, program: Program, c: ProofCard, parallax: Parallax, o: ProofsOptions): () => void {
  const { gl } = stage.ctx
  const box = c.box!
  const img = box.querySelector('img')
  const styles = getComputedStyle(box)
  // Read again when Backstage swaps the palette (lib/backstage.ts).
  let paper = rgb(styles.getPropertyValue('--color-paper-raised'))
  let ink = rgb(styles.getPropertyValue('--color-ink'))
  let seal = rgb(styles.getPropertyValue('--color-seal'))
  const onTheme = () => {
    paper = rgb(styles.getPropertyValue('--color-paper-raised'))
    ink = rgb(styles.getPropertyValue('--color-ink'))
    seal = rgb(styles.getPropertyValue('--color-seal'))
    stage.request()
  }
  const radius = parseFloat(styles.borderTopLeftRadius) || 0

  let tex: WebGLTexture | null = null
  let imageSize: [number, number] = [1, 1]
  let shown = false
  let removed = false
  let progress = printed.has(c.slug) ? 1 : 0
  let printing = false

  const hover = new Spring(presets.default, 0)
  const regX = new Spring(presets.release, 0)
  const regY = new Spring(presets.release, 0)
  const bend = new Spring(presets.default, 0)
  let lastMove = 0
  let lastScroll = { y: scrollY, t: performance.now() }

  // The photo next/image chose for this screen, decoded and scaled to the box
  // off the main thread: handing the <img> to texImage2D would decode it
  // there, a stall of up to a second for a large picture on a phone.
  const upload = async () => {
    if (!img) return
    let bitmap: ImageBitmap
    try {
      // Not while a page change flies (lib/handoff.ts).
      await settled()
      if (removed) return
      await img.decode()
      const width = Math.min(img.naturalWidth, MAX_TEXTURE, Math.ceil(box.clientWidth * Math.min(devicePixelRatio, 2) * 1.25))
      const size = { resizeWidth: width, resizeHeight: Math.round((width * img.naturalHeight) / img.naturalWidth), resizeQuality: 'high' } as const
      // From the file, the decode and the scaling run off the main thread;
      // from the <img>, Chrome scales on it (88 ms for one card, measured).
      // The file comes from the HTTP cache, where the <img> left it.
      const file = await fetch(img.currentSrc || img.src, { cache: 'force-cache' })
        .then((r) => (r.ok ? r.blob() : null))
        .catch(() => null)
      bitmap = await (file ? createImageBitmap(file, size).catch(() => createImageBitmap(img, size)) : createImageBitmap(img, size))
    } catch {
      return
    }
    if (removed) return bitmap.close()
    tex = gl.createTexture()!
    gl.bindTexture(gl.TEXTURE_2D, tex)
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false)
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, bitmap)
    gl.generateMipmap(gl.TEXTURE_2D)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    imageSize = [bitmap.width, bitmap.height]
    bitmap.close()
    // Already on screen as a photo (a return that landed on it, a reload down
    // the page): it is not taken back to dots to be printed under the reader's
    // eyes. Only a card still to come prints as it enters.
    const r = box.getBoundingClientRect()
    if (!printing && r.bottom > 0 && r.top < innerHeight) {
      progress = 1
      printed.add(c.slug)
    }
    stage.request()
  }

  // The plates follow the pointer's speed, then spring back into register.
  let last: { x: number; y: number; t: number } | null = null
  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return
    const t = e.timeStamp
    if (last && t > last.t) {
      const dt = (t - last.t) / 1000
      const [x, y] = clampLength(((e.clientX - last.x) / dt) * proofPrint.regGain, ((e.clientY - last.y) / dt) * proofPrint.regGain, proofPrint.regMax)
      regX.setTarget(x)
      regY.setTarget(y)
      lastMove = performance.now()
    }
    last = { x: e.clientX, y: e.clientY, t }
    stage.request()
  }
  const onEnter = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') return
    hover.setTarget(1)
    stage.request()
  }
  const onLeave = () => {
    hover.setTarget(0)
    regX.setTarget(0)
    regY.setTarget(0)
    last = null
    stage.request()
  }
  if (o.hover) {
    c.card.addEventListener('pointermove', onMove)
    c.card.addEventListener('pointerenter', onEnter)
    c.card.addEventListener('pointerleave', onLeave)
  }

  const view: View = {
    el: box,
    scroll: true,
    step(dt) {
      parallax.apply()
      // Scroll speed from the page itself, so it works with Lenis or without.
      const now = performance.now()
      const gap = now - lastScroll.t
      const speed = gap > 0 && gap < 100 ? ((scrollY - lastScroll.y) / gap) * 1000 : 0
      lastScroll = { y: scrollY, t: now }
      const b = Math.max(-proofPrint.bendMax, Math.min(proofPrint.bendMax, speed * proofPrint.bendGain))
      if (Math.abs(b - bend.target) > 1e-4) bend.setTarget(b)
      if (now - lastMove > 60 && (regX.target || regY.target)) {
        regX.setTarget(0)
        regY.setTarget(0)
      }
      const moving = [hover.step(dt), regX.step(dt), regY.step(dt), bend.step(dt)].some(Boolean)
      if (printing) {
        progress = Math.min(1, progress + dt / proofPrint.resolve)
        if (progress >= 1) {
          printing = false
          printed.add(c.slug)
        }
      }
      return moving || printing
    },
    draw(f: StageFrame) {
      // A handoff sheet is landing here: it shows the picture until then.
      if (!tex || box.dataset.handoff) return false
      // The print starts once the card is well into the viewport.
      if (!printing && progress < 1 && f.docY - scrollY < innerHeight * 0.85) printing = true
      program.use()
      gl.activeTexture(gl.TEXTURE0)
      gl.bindTexture(gl.TEXTURE_2D, tex)
      program.setInt('uImage', 0)
      const { scale, offset } = coverUv(imageSize[0], imageSize[1], f.cssW, f.cssH)
      program.set('uCover', scale[0], scale[1], offset[0], offset[1])
      program.set('uPan', parallax.zoom, parallax.shift)
      program.set('uOrigin', f.x, f.y)
      program.set('uCss', f.cssW, f.cssH)
      program.set('uDpr', f.dpr)
      program.set('uProgress', progress)
      program.set('uHover', hover.value * proofPrint.hoverPrint)
      program.set('uReg', regX.value, regY.value)
      program.set('uBend', bend.value)
      program.set('uCell', proofPrint.cell)
      program.set('uRadius', radius)
      program.set('uPaper', ...paper)
      program.set('uInk', ...ink)
      program.set('uSeal', ...seal)
      drawFullscreen(stage.ctx, null, f.width, f.height)
      // The picture is on the canvas: the DOM photo steps aside on the same frame.
      if (!shown) {
        shown = true
        box.dataset.print = 'gl'
      }
      return printing
    },
    lost() {
      delete box.dataset.print
    },
  }

  const onLanded = () => stage.request()
  addEventListener('handoff:landed', onLanded)
  addEventListener(BACKSTAGE_EVENT, onTheme)
  const remove = stage.add(view)
  void upload()
  return () => {
    removed = true
    removeEventListener('handoff:landed', onLanded)
    removeEventListener(BACKSTAGE_EVENT, onTheme)
    remove()
    delete box.dataset.print
    if (o.hover) {
      c.card.removeEventListener('pointermove', onMove)
      c.card.removeEventListener('pointerenter', onEnter)
      c.card.removeEventListener('pointerleave', onLeave)
    }
    if (tex) gl.deleteTexture(tex)
  }
}
