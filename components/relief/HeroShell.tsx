import type { ReactNode } from 'react'
import { getDictionary, type Lang } from '@/lib/i18n'
import type { DisplayFace } from '@/lib/relief/hero'
import type { VariantId } from '@/lib/relief/types'
import { HeroCanvas } from './HeroCanvas'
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
  nameAs: Name = 'h1',
  className = '',
  children,
}: {
  lang: Lang
  variant: VariantId
  display?: DisplayFace
  /** Engine options applied once the relief is mounted (lib/relief/hero.ts). */
  settings?: Record<string, string>
  /** On an experiment page the name is not the page's title: a <p>. */
  nameAs?: 'h1' | 'p'
  className?: string
  children?: ReactNode
}) {
  const t = getDictionary(lang)
  return (
    <>
      <section className={`hero ${className}`} aria-labelledby="hero-name" data-display={display === 'fraunces' ? undefined : display}>
        <Name id="hero-name" className="hero-name" lang="vi">
          <span className="line">Nguyễn</span>{' '}
          <span className="line">
            Minh
            <span className="stamp" aria-hidden="true">
              <Seal />
            </span>
          </span>
        </Name>
        {/* What Minh does and where, then for whom (D-067). */}
        {Name === 'h1' ? (
          <div className="hero-meta ui">
            <p>{t.hero.role}</p>
            <p className="hero-line">{t.hero.line}</p>
          </div>
        ) : null}
        <HeroCanvas variant={variant} settings={settings} labels={{ ...t.hero, cursor: t.cursor.hold }} />
      </section>
      {children}
    </>
  )
}
