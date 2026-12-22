import NextLink from 'next/link'
import { Sorts } from '@/components/primitives/Sorts'
import type { CSSProperties } from 'react'
import { Eyebrow } from '@/components/primitives/Eyebrow'
import { withCode } from '@/components/work/Prose'
import { errata, splitTitle } from '@/content/errata'
import { localePath, type Dictionary, type Lang } from '@/lib/i18n'
import { ErrataMarks } from './ErrataMarks'
import { ErrataPile } from './ErrataPile'
import { ProofMark } from './ProofMark'

// 05, the Errata (BRIEF §05): four things Minh deleted, reverted or got
// wrong, as sheets laid on a pile as the page scrolls (home.css and
// ErrataPile, on screens tall enough to hold a whole card; a plain column
// elsewhere).
// Each says what he thought, what happened and what he took from it, and
// links to the case study or Lab note that tells it in full. A printer's
// correction is drawn over each title (ProofMark). Everything is in the
// server HTML; the only script draws the marks as they enter.

export function Errata({ lang, t }: { lang: Lang; t: Dictionary['errata'] }) {
  return (
    <section id="errata" aria-labelledby="errata-title" className="py-section">
      <header className="grid-page mb-16 gap-y-4">
        <Eyebrow index="05" className="col-span-full">
          {t.eyebrow}
        </Eyebrow>
        <h2 id="errata-title" className="serif col-span-full m-0 max-w-[18ch] text-h2">
          {t.title}
        </h2>
      </header>
      <ol className="errata-stack grid-page m-0 list-none">
        {errata.map((e, i) => {
          const [before, phrase, after] = splitTitle(e, lang)
          return (
            <li key={e.id} className="errata-card col-span-full md:col-span-10 md:col-start-2" style={{ '--i': i } as CSSProperties}>
              <article aria-labelledby={`erratum-${e.id}`} className="grid gap-8 border border-rule bg-paper-raised p-6 shadow-lift md:p-12">
                <div className="grid gap-3">
                  <p className="mono m-0 text-ink-muted">
                    {t.label} {String(i + 1).padStart(2, '0')}
                  </p>
                  <h3 id={`erratum-${e.id}`} className="serif m-0 max-w-[24ch] text-h3">
                    {before}
                    {phrase ? <ProofMark kind={e.mark.kind}>{phrase}</ProofMark> : null}
                    {after}
                  </h3>
                </div>
                <dl className="m-0 grid gap-6 md:grid-cols-3 md:gap-8">
                  {(['thought', 'happened', 'learned'] as const).map((step) => (
                    <div key={step} className="grid content-start gap-2">
                      <dt className="ui text-ink-muted">{t.steps[step]}</dt>
                      <dd className="m-0">{withCode(e[step][lang])}</dd>
                    </div>
                  ))}
                </dl>
                <p className="ui m-0">
                  <NextLink href={localePath(lang, e.href)} aria-describedby={`erratum-${e.id}`} className="ink-line [--ink-rest:transparent]" data-magnet="">
                    <span data-magnet-label="">
                      <Sorts>{e.source === 'case' ? t.readCase : t.readNote}</Sorts> <span aria-hidden="true">→</span>
                    </span>
                  </NextLink>
                </p>
              </article>
            </li>
          )
        })}
      </ol>
      <ErrataMarks />
      <ErrataPile />
    </section>
  )
}
