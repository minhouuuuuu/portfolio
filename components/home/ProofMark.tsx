import type { ProofMark as Kind } from '@/content/errata'

// A printer's correction drawn in vermilion over a phrase (ART_DIRECTION §4):
// the deleatur (struck through, the stroke curling up into its loop), the
// strike, and the caret that marks something missing. The strokes are in
// the server's SVG, already drawn: without JS, and under reduced motion, the
// correction is simply there. ErrataMarks undraws the ones still below the
// fold and draws them as they enter (home.css, `[data-mark]`).
//
// Purely decorative: the SVG is hidden from assistive technology, and the
// phrase reads as plain text.

const STRIKE = 'M1 6.2 C 22 4.6, 58 5.8, 99 3.8'
const LOOP = 'M1 15 C 9 14, 15 8, 13 3.5 C 11.4 0.4, 6.4 1.6, 7.6 6 C 8.8 10.4, 15 11.6, 19 8.4'
const CARET = 'M2 15 L10 2.5 L18 15'

const svg = 'pointer-events-none absolute overflow-visible text-seal'

// Each SVG is sized in em, so a stroke width in its own units gives the same
// pen everywhere (about 0.075em). No non-scaling-stroke: with it, Chrome lays
// the dashes out in screen space and pathLength stops meaning the whole path.
function Stroke({ d, width, part = 0 }: { d: string; width: number; part?: number }) {
  return <path d={d} pathLength={1} data-part={part} fill="none" stroke="currentColor" strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" />
}

export function ProofMark({ kind, children }: { kind: Kind; children: string }) {
  return (
    <span data-mark="" className="relative whitespace-nowrap">
      {children}
      {kind !== 'caret' ? (
        <svg aria-hidden="true" focusable="false" viewBox="0 0 100 10" preserveAspectRatio="none" className={`${svg} proof-stroke -inset-x-[0.06em] top-[0.32em] h-[0.4em]`}>
          <Stroke d={STRIKE} width={1.9} />
        </svg>
      ) : null}
      {kind === 'deleatur' ? (
        <svg aria-hidden="true" focusable="false" viewBox="0 0 20 16" preserveAspectRatio="none" className={`${svg} proof-stroke top-[-0.32em] left-[calc(100%-0.02em)] h-[0.9em] w-[0.8em]`}>
          <Stroke d={LOOP} width={1.6} part={1} />
        </svg>
      ) : null}
      {kind === 'caret' ? (
        <svg aria-hidden="true" focusable="false" viewBox="0 0 20 16" className={`${svg} proof-stroke top-[0.74em] left-[-0.48em] h-[0.5em] w-[0.6em]`}>
          <Stroke d={CARET} width={2.8} />
        </svg>
      ) : null}
    </span>
  )
}
