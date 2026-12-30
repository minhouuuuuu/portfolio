import { getDictionary, type Lang } from '@/lib/i18n'
import { PullScript } from './PullScript'

// The back of the sheet, as the first paint of a first visit shows it
// (D-065): the name in blind relief, reversed, because the sheet lies face
// down on the block. Hidden unless the head script asked for it
// (lib/pull/boot.ts); the script after it inks it and turns it over. The
// real name is the <h1> under it, always painted: this is a copy, for show,
// so its words are CSS content (data-text) and the page's text holds the name
// and the role once.
//
// Written as a string: the script adds to it before React hydrates, and React
// leaves alone what it did not render.

export function PullIntro({ lang }: { lang: Lang }) {
  const { hero } = getDictionary(lang)
  const attr = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;')
  const back =
    '<div class="pull-side pull-back">' +
    '<div class="pull-plate"><p class="pull-name pull-blind" lang="vi"><span class="line" data-text="Nguyễn"></span><span class="line" data-text="Minh"></span></p></div>' +
    `<div class="hero-meta ui"><p data-text="${attr(hero.role)}"></p><p class="hero-line" data-text="${attr(hero.line)}"></p></div>` +
    '</div>' +
    '<p class="print-run mono" data-visible="true">PRINT RUN <span>000</span>/100</p>'
  return (
    <>
      <div className="pull" aria-hidden="true" suppressHydrationWarning dangerouslySetInnerHTML={{ __html: back }} />
      <PullScript />
    </>
  )
}
