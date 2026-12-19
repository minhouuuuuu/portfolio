// Motion tokens of the RELIEF redesign (ART_DIRECTION §7). Components read
// their easings, durations and springs from here, never from literals.

/** Cubic-bezier control points. */
export const ease = {
  /** Reveals and UI: a long, soft settle. */
  reveal: [0.16, 1, 0.3, 1],
  /** Pages, menu, Backstage flip: symmetric, heavier. */
  page: [0.76, 0, 0.24, 1],
} as const

export const easeCss = {
  reveal: `cubic-bezier(${ease.reveal.join(', ')})`,
  page: `cubic-bezier(${ease.page.join(', ')})`,
} as const

/** Seconds. */
export const duration = {
  micro: 0.13,
  ui: 0.32,
  reveal: 0.9,
  page: 0.9,
  /** The menu sheet: a page-sized surface, quicker than a page change. */
  sheet: 0.6,
  press: 0.1,
  stagger: 0.05,
  /** How long the ink print left by a hold takes to fade. */
  inkFade: 2.5,
  /** Every reveal becomes a fade this long under reduced motion. */
  fadeReduced: 0.2,
} as const

export interface SpringPreset {
  /** Damping ratio: 1 is critical (no overshoot), 0.8 bounces once. */
  damping: number
  /** Seconds for one undamped oscillation; smaller is stiffer. */
  response: number
}

export const spring = {
  default: { damping: 1, response: 0.35 },
  move: { damping: 1, response: 0.4 },
  /** The raking light: its inertia gives the lamp some weight. */
  light: { damping: 1, response: 0.5 },
  /** One slow pass of the lamp on touch screens, which have no hover. */
  lightSweep: { damping: 1, response: 2.4 },
  /** Paper coming back after a hold, plates re-registering. */
  release: { damping: 0.8, response: 0.4 },
  /** The seal falling on the print. */
  seal: { damping: 0.8, response: 0.3 },
} as const satisfies Record<string, SpringPreset>

/**
 * A preset as a Motion transition (framer-motion 12.38). Motion would take
 * `visualDuration` and `bounce` too: its source sets the period to
 * visualDuration × 1.2 and the damping ratio to 1 − bounce, the same model as
 * ours. Passing stiffness and damping directly keeps the values exact.
 */
export function toMotion(preset: SpringPreset) {
  const stiffness = ((2 * Math.PI) / preset.response) ** 2
  return { type: 'spring' as const, stiffness, damping: 2 * preset.damping * Math.sqrt(stiffness), mass: 1 }
}

/**
 * The easings and durations as CSS custom properties. The root layout puts
 * them on <html>; tokens.css exposes them to Tailwind, hero.css reads them.
 */
export function cssMotionVars(): Record<string, string> {
  const vars: Record<string, string> = {
    '--motion-ease-reveal': easeCss.reveal,
    '--motion-ease-page': easeCss.page,
  }
  for (const [name, seconds] of Object.entries(duration)) vars[`--motion-${name}`] = `${seconds}s`
  vars['--motion-press-scale'] = String(pressScale)
  vars['--motion-loopCommit'] = `${loopBack.commit}s`
  return vars
}

/**
 * Smooth scroll (Lenis, D-002). The wheel moves a target and the page follows
 * it with inertia: each frame covers `lerp` of the distance left, at 60 fps.
 * Keyboard and touch scrolling stay native.
 */
export const scroll = {
  lerp: 0.1,
  wheelMultiplier: 1,
} as const

/**
 * The ink cursor (D-034): a dot that trails the pointer on the `move` spring
 * and opens into a label over elements that carry `data-cursor`.
 */
export const inkCursor = {
  /** Diameter of the dot, CSS px. */
  size: 8,
  /** Height of the label pill it opens into, CSS px. */
  labelHeight: 28,
} as const

/** Rubber-band constant past the end of a drag. */
export const rubberBand = 0.55

/** Pressed controls scale to this over `duration.press`. */
export const pressScale = 0.97

/** The seal falling onto the print at the end of the Print run. */
export const stampDrop = {
  /** It starts a little above the paper, so larger, and turned. */
  fromScale: 1.35,
  fromRotate: -7,
  toRotate: -2,
  /** Opacity reaches 1 in this many seconds: it lands, it doesn't fade. */
  appear: 0.06,
} as const

/** The Print run counter only shows if loading takes longer than this (s). */
export const printRunDelay = 0.4

/** Prototype C: type knocked loose by the pointer, then reset by hand. */
export const typeset = {
  /** Seconds for a disturbed cell to settle back into its sort. */
  settle: 0.9,
  /** Loose sorts change this many times a second. Each swap covers one cell
   *  of a patch about 70 px wide, far under the WCAG 2.3.1 flash area. */
  shuffleHz: 12,
  /** Reach of the hand, in cells. */
  radiusCells: 2.6,
} as const


/**
 * The ink reveal of the Foreword: each line is uncovered by a mask that soaks
 * in like ink in paper, a sprite of thresholded noise (public/textures/
 * ink-mask.png, scripts/make-ink-mask.mjs) played in steps.
 */
export const inkReveal = {
  /** Frames in the sprite; the CSS plays them in this many steps. */
  frames: 16,
} as const

/**
 * The print of a Proof (D-038): halftone plates in ink and vermillion that
 * resolve into the photo, plates knocked out of register by the pointer, and
 * a bend from the scroll speed.
 */
export const proofPrint = {
  /** Seconds from the first dots to the whole photo. */
  resolve: 1.1,
  /** Halftone cell, CSS px. */
  cell: 7,
  /** Registration offset per px/s of pointer speed, and its limit, CSS px. */
  regGain: 0.006,
  regMax: 6,
  /** How much of the halftone comes back while the pointer is over a card. */
  hoverPrint: 0.18,
  /** Bend per px/s of scroll speed, and its limit, as a share of the height. */
  bendGain: 0.000012,
  bendMax: 0.05,
} as const

/** Parallax of the Proofs: offset per px from the viewport centre, by depth. */
export const parallaxDepths = [0, 0.06, 0.12] as const

/**
 * The parallax list (D-NEXT-showcase). Each Proof has three layers: the card
 * with its title at its wall depth, the media box a little deeper (it trails
 * the title), and the photo panning inside its box, deepest of all.
 */
export const proofLayers = {
  /** The box trails its card by this much per px from the viewport centre. */
  media: 0.035,
  /** …never further than this, CSS px: less than the gap above the title. */
  mediaMax: 12,
  /** The photo is drawn this much larger than its box, so it can pan. */
  zoom: 1.12,
} as const

/**
 * The invisible page change (D-NEXT-showcase). The rest of the page steps
 * away under a sheet of paper while the media lifts, the route changes under
 * it, then the media flies to its new place as the paper clears. Exit and
 * flight together take `duration.page`.
 */
export const handoffTiming = {
  /** The page steps away; the route changes once it is covered. */
  exit: 0.3,
  /** The media flies to its new place. */
  flight: duration.page - 0.3,
} as const

/**
 * The loop back (D-NEXT-showcase): past the end of a case study, the next
 * project's picture rises; scrolling on to the end of it, by wheel, touch or
 * pointer only, takes the reader back to the Proofs, at that project.
 */
export const loopBack = {
  /** The runway, in viewport heights: the picture rises for one, then holds. */
  runway: 1.6,
  /** Share of the runway that counts as its end. */
  end: 0.995,
  /** Below this share the loop re-arms (after a Back, or a cancel). */
  rearm: 0.9,
  /** A gesture older than this, in seconds, does not count. */
  gesture: 0.8,
  /** Seconds at the end before the page changes; scrolling up cancels. */
  commit: 0.45,
  /** The picture's scale at the start of the runway. */
  fromScale: 0.62,
} as const

/**
 * The Index (slice S5). Its rows move to their new place when a filter or
 * the layout changes, and on a mouse a framed picture of the hovered project
 * trails the pointer on the `move` spring, leaning with its speed.
 */
export const workIndex = {
  /** Width of the trailing picture, CSS px. */
  thumbWidth: 288,
  /** Gap between the pointer and the picture's left edge, CSS px. */
  thumbOffset: 32,
  /** Lean in degrees per px/s of horizontal speed, and its limit. */
  tiltGain: 0.004,
  tiltMax: 5,
} as const
