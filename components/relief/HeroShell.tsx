import type { ReactNode } from 'react'
import { getDictionary, type Lang } from '@/lib/i18n'
import type { DisplayFace } from '@/lib/relief/hero'
import type { VariantId } from '@/lib/relief/types'
import { HeroCanvas } from './HeroCanvas'
import type { OverlayOption } from './PrototypeOverlay'
import { Seal } from './Seal'

// The hero as the server renders it: the name in ink is the LCP element and
// reads the same with or without JS (D-002). Once loaded, the relief is drawn
// on the site's one canvas, under the hero (lib/stage), and the text turns
// transparent; it stays in the DOM. Without the relief, CSS presses it in.
// The display face is set here, in the server HTML, so the LCP text never
// swaps faces; the relief rasterises whatever face the name is set in.

export function HeroShell({
  lang,
  variant,
  display = 'fraunces',
  settings,
  options,
  children,
}: {
  lang: Lang
  variant: VariantId
  display?: DisplayFace
  /** Engine options applied once the relief is mounted (lib/relief/hero.ts). */
  settings?: Record<string, string>
  /** The prototype panel of the lab pages; the site itself has none. */
  options?: OverlayOption[]
  children?: ReactNode
}) {
  const t = getDictionary(lang)
  return (
    <>
      <section className="hero" aria-labelledby="hero-name" data-display={display === 'fraunces' ? undefined : display}>
        <h1 id="hero-name" className="hero-name" lang="vi">
          <span className="line">Nguyễn</span>{' '}
          <span className="line">
            Minh
            <span className="stamp" aria-hidden="true">
              <Seal />
            </span>
          </span>
        </h1>
        {/* Only the role in the hero: the status moves to the Contact (D-006). */}
        <div className="hero-meta ui">
          <p>{t.hero.role}</p>
        </div>
        <HeroCanvas variant={variant} settings={settings} options={options} labels={{ ...t.hero, cursor: t.cursor.hold }} />
      </section>
      {children}
    </>
  )
}
