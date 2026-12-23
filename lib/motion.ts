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
  /** The menu drawer: the page slides aside to show the menu under it. */
  drawer: 0.8,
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
  vars['--motion-drawer-lag'] = String(drawer.lag)
  vars['--motion-loopCommit'] = `${loopBack.commit}s`
  vars['--motion-rise-from'] = `${rise.fromPercent}%`
  vars['--motion-rise-bleed'] = `${rise.maskBleed}em`
  vars['--motion-roll-stagger'] = `${sortRoll.stagger}s`
  vars['--motion-press3d-perspective'] = `${press3d.perspective}px`
  vars['--motion-pull-rub'] = `${pullIntro.rub}s`
  vars['--motion-pull-skip'] = `${pullIntro.skip}s`
  vars['--motion-pull-stroke'] = `${pullIntro.stroke}s`
  vars['--motion-pull-stroke-ease'] = `cubic-bezier(${pullIntro.strokeEase.join(', ')})`
  vars['--motion-pull-stroke-last'] = `${pullIntro.strokeLast}s`
  vars['--motion-pull-stroke-ghost'] = `${pullIntro.strokeGhost}s`
  vars['--motion-errata-tab'] = `${errataPile.tab}rem`
  vars['--motion-errata-perspective'] = `${errataPile.perspective}px`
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

/**
 * The menu drawer (D-046). The page and the panel's edge move together
 * over `duration.drawer`; the panel's content lags behind its edge by this
 * share of the panel's width, so it reads as lying under the page.
 */
export const drawer = {
  lag: 0.3,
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

/**
 * The press of a first visit (D-065): the sheet lies face down on the inked
 * block, a hand rubs its back until the name shows through, reversed, then
 * peels it off and turns it over. From the first paint to the sheet landing:
 * `rub` + `turn`, 1.8 s, the limit of BRIEF §00; never 2 s (§14).
 */
export const pullIntro = {
  /** The turn starts at the latest this long after the first paint, s. The
   *  stylesheet alone clears the sheet then if the script never came. */
  rub: 0.9,
  /** A script later than this leaves the sheet to the stylesheet, s. */
  takeOver: 0.6,
  /** The shortest rub, for a script that came in just before that, s. */
  rubMin: 0.45,
  /** One stroke of the hand: the ghost of the ink, then the ink itself, s. */
  strokeGhost: 0.4,
  stroke: 0.6,
  /** Already moving at its start: the strokes follow each other, and a slow
   *  start would stop the hand at each one. */
  strokeEase: [0.3, 0.25, 0.25, 1],
  /** The last one, when the time is up: on a slow connection it covers most
   *  of the name. */
  strokeLast: 0.45,
  turn: duration.page,
  /** Softer in the middle than `ease.page`: the bend is the thing to see, and
   *  each strip already turns in less than the whole time. */
  turnEase: [0.5, 0, 0.25, 1],
  /** A key, a click or a scroll clears everything in this long, s. */
  skip: 0.16,
  /** The sheet is cut in this many strips to bend, by viewport width. */
  strips: { narrow: 10, wide: 18 },
  /** How far the edge in the hand is ahead of the edge still on the block,
   *  as a share of the turn: the bend of the paper. */
  lag: 0.3,
  /** Perspective, in widths of the sheet. */
  perspective: 1.9,
  /** Keyframes of the turn. Linear between two, so enough to hide it. */
  steps: 32,
  /** Darkest shade on each side as the sheet stands on its edge. */
  shadeBack: 0.16,
  shadeFront: 0.38,
  /** The corner furniture comes back this far from its place, CSS px. */
  chromeRise: 10,
} as const

/**
 * The printer's corrections of the Errata (S7). Each stroke draws in
 * `duration.reveal`; a mark's second stroke (the deleatur's loop) starts
 * `followOn` seconds after its first, and each card waits `perCard` after the
 * one above when several enter together.
 */
export const proofMarks = {
  followOn: 0.5,
  perCard: 0.12,
} as const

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
 * The parallax list (D-048). Each Proof has three layers: the card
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
 * The invisible page change (D-048). The rest of the page steps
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
 * The loop back (D-048): past the end of a case study, the next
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

/**
 * The footer's name (D-045). As the page reaches its end, some
 * capitals are drawn down through one thin band, each to its own length.
 * Progress follows the scroll from the moment the name enters the viewport
 * to the bottom of the page; no time is involved, only distance.
 */
export const footerStretch = {
  /** The longest stretch, in em of the name, desktop and phones. */
  maxEm: 2.2,
  maxEmNarrow: 3.6,
  /** The room kept under the name. It is shorter than the longest stretch:
   *  the longest letters run on past it and are cut off, and the page never
   *  changes height. Phones get more: the name is small there. */
  reserveEm: 1.6,
  reserveEmNarrow: 2.8,
  /** Share of the longest stretch for each letter, in order, spaces skipped.
   *  N and M stay put: a diagonal crosses every row of them. */
  lengths: [0, 1, 0.42, 0.66, 0.22, 0, 0, 0.84, 0, 0.5],
  /**
   * The band each capital stretches through, in em above the baseline of
   * the static Fraunces: `center` and `height`. Each sits where every edge
   * crossing the row is vertical, so the band scales into straight bars.
   * Measured once by drawing each glyph at 1000 px on a canvas and keeping
   * the longest run of rows whose alpha differ by 6/255 at most: G its two
   * sides at mid-height, U its stems just above the bowl, Y its stem, Ễ its
   * stem between the arms, I and H their stems. N and M have no such row.
   */
  bands: {
    G: { center: 0.3485, height: 0.009 },
    U: { center: 0.1955, height: 0.005 },
    Y: { center: 0.15, height: 0.02 },
    Ễ: { center: 0.48, height: 0.02 },
    I: { center: 0.35, height: 0.02 },
    H: { center: 0.49, height: 0.02 },
  } as Record<string, { center: number; height: number }>,
  /** Scroll progress to stretch: slow to start, slow to land on the last row. */
  ease: [0.37, 0, 0.63, 1],
} as const

/**
 * The Vietnamese ASCII glow of the footer (slice S11). Soft glows drawn in
 * letters, which the pointer lights up and scrambles. Each swap covers one
 * cell of a patch under `radius`, at low ink, far under the WCAG 2.3.1 flash
 * area; the patch settles back to the still glow over `settle`.
 */
export const footerAscii = {
  /** Disturbed cells change this many times a second. */
  shuffleHz: 12,
  /** Seconds for a disturbed cell to settle back to the still glow. */
  settle: 0.9,
  /** Reach of the pointer's glow, CSS px. */
  radius: 120,
  /** How much the pointer adds to the glow at its centre, 0 to 1. */
  glow: 0.55,
} as const

/**
 * The footer's wordmark in relief on the canvas (slice S11): the same lamp
 * as the hero, but the plate stands out of the paper. The lamp rests at the
 * top left and follows the pointer on the `light` spring.
 */
export const footerRelief = {
  /** Lamp at rest, in half-sizes of the view from the name's centre. */
  rest: { x: -0.75, y: -0.85 },
  /** How far the lamp can stray from the name, in the same unit. */
  reach: 1.6,
} as const

/**
 * The 404 "Erratum": the colour plates of the headline printed out of
 * register. The pointer pulls them further apart, up to `regMax`, and they
 * settle over `duration.ui` on the reveal curve.
 */
export const erratum = {
  /** Offset of the vermilion and the grey plate at rest, CSS px. */
  rest: [
    [3, -2],
    [-2, 3],
  ],
  /** Extra offset the pointer can add, CSS px. */
  regMax: 6,
} as const

/**
 * The Contact's copy button (slice S10): the check is drawn over `duration.ui`
 * on the reveal easing, and stays this long before "Copy" comes back (s).
 */
export const copyFeedback = {
  hold: 2.4,
} as const

/**
 * The Route (slice S8). On wide screens the section holds still while the
 * milestones slide past, the line draws itself and the km count up, all on
 * the scroll; on phones and under reduced motion it is a plain column.
 */
export const routeMotion = {
  /** Px of page scroll per px the milestones travel sideways. */
  scrollPerPx: 1.5,
  /** At least this many screens of scroll while pinned, so the km never race. */
  minScreens: 1.6,
  /** Seconds for the line and the km on phones, once the map is in view. */
  countUp: 1.1,
} as const

/** The Backstage HUD and its motion labels (lib/backstage/tools.ts). */
export const backstageHud = {
  /** Seconds between two readings of the HUD. */
  refresh: 0.5,
  /** Gap between the pointer and the label, CSS px. */
  offset: 16,
} as const

/**
 * The motion pass (D-058). Titles and display lines rise into place out of
 * the line they sit on, like sorts pushed up into the chase; large serif
 * paragraphs soak in with the Foreword's ink; pictures in a frame are
 * uncovered from the bottom, as a sheet is peeled off the plate.
 */
export const rise = {
  /** Where a line starts, in % of its own height below its mask. */
  fromPercent: 135,
  /** Delay between two lines of one block, s. */
  stagger: duration.stagger,
  /** Extra room above and below the mask, em, so diacritics are never cut. */
  maskBleed: 0.14,
  /** Below this share of the viewport's height from its bottom, it starts. */
  rootMargin: '0px 0px -10% 0px',
  /** Waits this long after a resize before splitting the lines again, s. */
  resplit: 0.2,
} as const

/**
 * A magnetic control (D-058): pressed by the pointer, the control leans
 * toward it on the `magnet` spring, its label a little further, as a paper
 * cut-out lifted at one end; on leave it falls back on the `release` spring.
 */
export const magnet = {
  /** Share of the pointer's offset from the centre the shape follows. */
  pull: 0.22,
  /** Share the label follows, on top of the shape. */
  labelPull: 0.14,
  /** Neither ever goes further than this, CSS px. */
  max: 10,
  labelMax: 6,
} as const

/** Springs of the magnet: following the pointer, then letting go. */
export const magnetSpring = {
  follow: { damping: 1, response: 0.3 },
  release: spring.release,
} as const satisfies Record<string, SpringPreset>

/**
 * A card pressed by the pointer (D-058): the side under the pointer gives
 * a little, as a sheet on a soft blanket. Degrees at the card's edge.
 */
export const press3d = {
  maxDeg: 3,
  /** Perspective of the wall the card hangs on, CSS px. */
  perspective: 900,
} as const

/**
 * The fresh impression of a UI label (D-058): on hover each letter rolls up
 * and the same letter, freshly inked, takes its place, one after the other.
 */
export const sortRoll = {
  /** Delay between two letters, s. */
  stagger: 0.018,
} as const

/**
 * The Errata as sheets laid on a pile (D-058). Each sheet comes in tipped
 * back from the hand and settles flat; the sheets under it sink a little
 * and fade under the new one, so only their label rows show, like tabs.
 */
export const errataPile = {
  /** Tilt of an incoming sheet, deg (rotateX, top edge away). */
  tilt: 9,
  /** Scale lost per sheet laid on top. */
  scaleStep: 0.035,
  /** Opacity of a covered sheet's content, and of an incoming one before it
   *  inks in. Zero: half-inked text would be readable at a contrast below
   *  AA (axe flags it); the label row stays in full ink as the tab. */
  dim: 0,
  /** An incoming sheet's content inks in between these shares of its way. */
  inkFrom: 0.3,
  inkTo: 0.8,
  /** Space between the label rows of the pile, rem. */
  tab: 4.25,
  /** Perspective of the pile, CSS px. */
  perspective: 1400,
} as const
