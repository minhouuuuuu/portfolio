// The NM seal (ART_DIRECTION §4): a vermilion square with the letters left
// unprinted, like a carved stamp. One path, even-odd fill: the letters are
// holes, so the paper shows through them on any background. The outline
// wobbles a little, the way a stamp edge drinks the ink. Original drawing.

const OUTLINE = 'M5.5 6.2 L27 5.1 L49.5 5.9 L72 4.8 L94.6 6 L95.2 28 L94.4 50.5 L95.6 73 L94.8 94.7 L72.5 95.4 L50 94.5 L27.5 95.6 L5.2 94.9 L6 72 L4.9 49.5 L5.8 27 Z'

// Typecase capitals with short slab serifs, slightly uneven on purpose.
const N =
  'M14.5 25.5 L25.2 25.5 L36.4 56.5 L36.4 31 L33.6 31 L33.6 25.5 L45 25.5 L45 31 L42.4 31 L42.4 74.5 L35.6 74.5 L23.4 42.2 L23.4 69 L26.4 69 L26.4 74.5 L14.6 74.5 L14.6 69 L17.4 69 L17.4 31 L14.5 31 Z'

const M =
  'M51 25.5 L61.6 25.5 L68.4 48.4 L75.3 25.5 L86 25.5 L86 31 L83.2 31 L83.2 69 L86 69 L86 74.5 L74.5 74.5 L74.5 69 L77.2 69 L77.2 41.5 L70.4 63.5 L66.4 63.5 L59.6 41.5 L59.6 69 L62.4 69 L62.4 74.5 L51 74.5 L51 69 L53.8 69 L53.8 31 L51 31 Z'

export function Seal({ title }: { title?: string }) {
  return (
    <svg viewBox="0 0 100 100" role={title ? 'img' : undefined} aria-hidden={title ? undefined : true}>
      {title ? <title>{title}</title> : null}
      <path d={`${OUTLINE} ${N} ${M}`} fill="var(--color-seal)" fillRule="evenodd" />
    </svg>
  )
}
