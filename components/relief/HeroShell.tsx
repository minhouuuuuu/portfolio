import type { ReactNode } from 'react'
import { getDictionary, localePath, type Lang } from '@/lib/i18n'
import type { DisplayFace } from '@/lib/relief/hero'
import type { VariantId } from '@/lib/relief/types'
import { HanoiClock } from './HanoiClock'
import { HeroCanvas } from './HeroCanvas'
import type { OverlayOption } from './PrototypeOverlay'
import { Seal } from './Seal'

// The hero as the server renders it: the name in ink is the LCP element and
// reads the same with or without JS (D-002). The canvas island draws over it
// once loaded and makes the text transparent; the text stays in the DOM.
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
      {/* The four corners as they were in Phase 2; slice S1 rebuilds them. */}
      <header className="chrome">
        <a className="chrome-tl" href={localePath(lang, '/')}>
          <Seal title={t.chrome.home} />
        </a>
        <button className="chrome-tr ui" type="button" aria-disabled="true">
          {t.chrome.menu}
        </button>
        <a className="chrome-bl ui" href={localePath(lang, '/work')}>
          {t.chrome.seeAllWork} <span aria-hidden="true">→</span>
        </a>
        <div className="chrome-br">
          <HanoiClock />
        </div>
      </header>
      <main>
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
          <HeroCanvas variant={variant} settings={settings} options={options} labels={t.hero} />
        </section>
        {children}
      </main>
    </>
  )
}
