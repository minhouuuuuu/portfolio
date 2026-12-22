import { Fragment, type CSSProperties, type ReactNode } from 'react'

// A UI label set in loose sorts (D-058): each letter in a span of its own,
// so on hover it can roll up and the same letter, freshly inked, take its
// place (`sorts` in chrome.css). The copy that rolls in is the letter's
// text-shadow, so the label is read and copied once, as written. Words stay
// whole: the spaces between them are plain text. Only strings are split;
// anything else is passed through. No hooks: it renders on either side.

const segmenter = typeof Intl !== 'undefined' && 'Segmenter' in Intl ? new Intl.Segmenter(undefined, { granularity: 'grapheme' }) : null

function graphemes(word: string): string[] {
  return segmenter ? Array.from(segmenter.segment(word), (s) => s.segment) : Array.from(word)
}

export function Sorts({ children, className }: { children: ReactNode; className?: string }) {
  if (typeof children !== 'string') return <>{children}</>
  let n = 0
  const words = children.split(' ')
  return (
    <span className={className ? `sorts ${className}` : 'sorts'} data-magnet-label="">
      {words.map((word, w) => (
        <Fragment key={w}>
          {w > 0 ? ' ' : null}
          <span className="sorts-w">
            {graphemes(word).map((c, i) => (
              <span key={i} className="sorts-c" data-c={c} style={{ '--i': n++ } as CSSProperties}>
                {c}
              </span>
            ))}
          </span>
        </Fragment>
      ))}
    </span>
  )
}
