import { parallaxDepths, proofLayers } from '@/lib/motion'
import { layerOffsets, panShift, parallaxOffset } from './geometry'

// The parallax list of the Proofs (D-038, D-NEXT-showcase). Three layers per
// card, all from one measure of the card:
//   - the card, with its title, at its depth on the wall (wide screens);
//   - the media box, which trails the title a little (wide screens);
//   - the photo, which pans inside its box (every screen).
// Only the media <figure> and the photo move inside the card: a transform on
// the title's ancestors would shrink the link's ::after, the card's hit area.
//
// This module ships with the home (ProofsMotion), so the cards are in place
// before a returning handoff measures them. It stays small: no GSAP, no GL.
// One instance per card, shared by the plain loop and the stage's views.

export function depthFactor(card: HTMLElement, wall: boolean): number {
  if (!wall) return 0
  const depth = Number(card.dataset.depth ?? 0)
  return parallaxDepths[Math.max(0, Math.min(parallaxDepths.length - 1, depth))]
}

const round = (v: number, step: number) => Math.round(v / step) * step

export class Parallax {
  /** Where the photo sits in its box, a share of its height (panShift). */
  shift = 0
  readonly zoom = proofLayers.zoom
  private offset = 0
  private mediaOffset = 0
  private docTop = 0
  private height = 0
  private measuredAt = -Infinity
  private readonly figure: HTMLElement | null
  private readonly photo: HTMLElement | null

  constructor(
    readonly card: HTMLElement,
    private readonly factor: number,
    readonly wall: boolean,
  ) {
    const box = card.querySelector<HTMLElement>('[data-plane]')
    this.figure = box?.closest('figure') ?? null
    this.photo = box?.querySelector<HTMLElement>('img') ?? null
  }

  apply() {
    const now = performance.now()
    // A forced layout at most twice a second, before this frame's writes.
    if (now - this.measuredAt > 500) {
      const r = this.card.getBoundingClientRect()
      this.docTop = r.top + scrollY - this.offset
      this.height = r.height
      this.measuredAt = now
    }
    const at = { docTop: this.docTop, height: this.height, scrollY, viewportH: innerHeight }
    const y = this.factor ? round(parallaxOffset({ ...at, factor: this.factor }), 0.1) : 0
    if (y !== this.offset) {
      this.offset = y
      this.card.style.transform = y ? `translate3d(0, ${y}px, 0)` : ''
    }
    const layers = layerOffsets({ ...at, media: this.wall ? proofLayers.media : 0, mediaMax: proofLayers.mediaMax })
    const m = round(layers.media, 0.1)
    if (this.figure && m !== this.mediaOffset) {
      this.mediaOffset = m
      this.figure.style.transform = m ? `translate3d(0, ${m}px, 0)` : ''
    }
    const shift = round(panShift(layers.pan, this.zoom), 0.0005)
    if (shift !== this.shift) {
      this.shift = shift
      // translateY's percentage is of the photo's own, unscaled height: the box's.
      if (this.photo) this.photo.style.transform = `translate3d(0, ${(shift * 100).toFixed(2)}%, 0) scale(${this.zoom})`
    }
  }

  reset() {
    this.card.style.transform = ''
    if (this.figure) this.figure.style.transform = ''
    if (this.photo) this.photo.style.transform = ''
    this.offset = this.mediaOffset = this.shift = 0
    this.measuredAt = -Infinity
  }
}

const registry = new WeakMap<HTMLElement, Parallax>()

/** The card's parallax, created once; a new layout (wall or stack) replaces it. */
export function parallaxFor(card: HTMLElement, wall: boolean): Parallax {
  let p = registry.get(card)
  const factor = depthFactor(card, wall)
  if (!p || p.wall !== wall) {
    p?.reset()
    p = new Parallax(card, factor, wall)
    registry.set(card, p)
  }
  return p
}

/** The parallax on its own loop: from hydration, and where there is no stage. */
export function createParallaxLoop(cards: HTMLElement[], wall: boolean): () => void {
  const items = cards.map((c) => parallaxFor(c, wall))
  let raf = 0
  const frame = () => {
    raf = 0
    for (const p of items) p.apply()
  }
  const onScroll = () => {
    raf ||= requestAnimationFrame(frame)
  }
  addEventListener('scroll', onScroll, { passive: true })
  addEventListener('resize', onScroll)
  // Synchronously, so a returning sheet measures the cards where they will be.
  frame()
  return () => {
    removeEventListener('scroll', onScroll)
    removeEventListener('resize', onScroll)
    cancelAnimationFrame(raf)
    for (const p of items) p.reset()
  }
}
