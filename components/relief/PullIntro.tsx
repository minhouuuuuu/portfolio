import { getDictionary, type Lang } from '@/lib/i18n'
import { PrintRunText } from './PrintRunText'

// The back of the sheet, as the first paint of a first visit shows it
// (D-065): the name in blind relief, reversed, because the sheet lies face
// down on the block. Hidden unless the head script asked for it
// (lib/pull/boot.ts); lib/pull/intro.ts inks it and turns it over. The
// real name is the <h1> under it, always painted: this is a copy, for show,
// so its words are CSS content (data-text) and the page's text holds the name
// and the role once.

export function PullIntro({ lang }: { lang: Lang }) {
  const t = getDictionary(lang)
  return (
    <div className="pull" aria-hidden="true">
      <div className="pull-side pull-back">
        <div className="pull-plate">
          <p className="pull-name pull-blind" lang="vi">
            <span className="line" data-text="Nguyễn" />
            <span className="line" data-text="Minh" />
          </p>
        </div>
        <div className="hero-meta ui">
          <p data-text={t.hero.role} />
        </div>
      </div>
      <p className="print-run mono" data-visible="true">
        <PrintRunText />
      </p>
    </div>
  )
}
