import type { ReactNode } from 'react'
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
  variant,
  display = 'fraunces',
  settings,
  options,
  children,
}: {
  variant: VariantId
  display?: DisplayFace
  /** Engine options applied once the relief is mounted (lib/relief/hero.ts). */
  settings?: Record<string, string>
  options?: OverlayOption[]
  children?: ReactNode
}) {
  return (
    <>
      <header className="chrome">
        <a className="chrome-tl" href="/">
          <Seal title="Nguyễn Minh, home" />
        </a>
        <button className="chrome-tr ui" type="button" aria-disabled="true">
          Menu
        </button>
        <a className="chrome-bl ui" href="/#projects">
          See all work →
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
          <div className="hero-meta ui">
            <p>Creative Developer · Hanoi</p>
            <p>Previously at Izhak Interact · Available now</p>
          </div>
          <HeroCanvas variant={variant} settings={settings} options={options} />
        </section>
        {children}
      </main>
    </>
  )
}
