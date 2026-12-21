import type { CSSProperties } from 'react'
import { Eyebrow } from '@/components/primitives/Eyebrow'
import { Link } from '@/components/primitives/Link'
import { Seal } from '@/components/relief/Seal'
import { cv, labMetrics, stats } from '@/content/site'
import type { Dictionary, Lang } from '@/lib/i18n'
import { ImageCompare } from './ImageCompare'
import { PrintedAt } from './PrintedAt'
import { StatRoll } from './StatRoll'

// 07, the Colophon (BRIEF §07): who made the site and how. The seal stands
// in for the portrait until there is one (D-008). The three stats are in the
// server HTML at their real value (D-007); StatRoll only rolls them into
// place when they come into view. "Printed at" shows the last lab run until
// the visitor's own figures arrive, after the LCP (PrintedAt). The compare
// is two real captures, the old site and this one, at 1440 × 900.

function figure(value: (typeof stats)[number]['value'], prefix = '') {
  return prefix + (typeof value === 'number' ? String(value) : value.join('–'))
}

export function Colophon({ lang, t, pdf }: { lang: Lang; t: Dictionary['colophon']; pdf: string }) {
  return (
    <section id="about" aria-labelledby="colophon-title" className="py-section">
      <header className="grid-page mb-16 gap-y-4">
        <Eyebrow index="07" className="col-span-full">
          {t.eyebrow}
        </Eyebrow>
        <h2 id="colophon-title" className="serif col-span-full m-0 max-w-[18ch] text-h2">
          {t.title}
        </h2>
      </header>

      <div className="grid-page gap-y-12">
        <figure className="col-span-full m-0 grid content-start gap-3 md:col-span-4">
          <div className="w-40 md:w-[min(100%,14rem)]">
            <Seal />
          </div>
          <figcaption className="ui text-ink-muted">{t.sealCaption}</figcaption>
        </figure>
        <div className="col-span-full grid max-w-[60ch] content-start gap-5 md:col-start-6 md:col-end-13">
          {t.about.map((p) => (
            <p key={p} className="m-0">
              {p}
            </p>
          ))}
          <p className="m-0">
            <Link href={cv[lang]} hrefLang={lang} type="application/pdf">
              {t.cv}
              <span className="sr-only"> {pdf}</span>
            </Link>
          </p>
        </div>
      </div>

      <dl aria-label={t.statsLabel} className="grid-page mt-24 gap-y-10">
        {stats.map((s, i) => (
          <div key={s.label.en} className="col-span-full flex flex-col-reverse gap-2 border-t border-rule pt-4 md:col-span-4">
            <dt className="ui text-ink-muted">{s.label[lang]}</dt>
            <dd className="m-0">
              <span data-roll="" className="stat-roll serif" style={{ '--roll-index': i } as CSSProperties}>
                <span>{figure(s.value, s.prefix)}</span>
              </span>
            </dd>
          </div>
        ))}
      </dl>
      <StatRoll root="about" />

      <div className="grid-page mt-24 gap-y-12">
        <dl aria-label={t.madeLabel} className="col-span-full m-0 grid content-start gap-8 md:col-span-5">
          <div className="grid gap-2 border-t border-rule pt-4">
            <dt className="ui text-ink-muted">{t.setIn}</dt>
            <dd className="m-0">{t.setInValue}</dd>
          </div>
          <div className="grid gap-2 border-t border-rule pt-4">
            <dt className="ui text-ink-muted">{t.builtWith}</dt>
            <dd className="m-0">{t.builtWithValue}</dd>
          </div>
          <PrintedAt
            lang={lang}
            lab={{ fps: labMetrics.fps, lcpMs: labMetrics.lcpMs, jsKB: labMetrics.jsKB }}
            t={{ printedAt: t.printedAt, fps: t.fps, lcp: t.lcp, js: t.js, ms: t.ms, kb: t.kb, lab: t.lab, live: t.live, labTag: t.labTag }}
          />
        </dl>
        <div className="col-span-full md:col-start-7 md:col-end-13">
          <ImageCompare
            before={{ src: '/colophon/old-site-1440.jpg', alt: t.compare.oldAlt }}
            after={{ src: '/colophon/new-site-1440.jpg', alt: t.compare.newAlt }}
            t={{ label: t.compare.label, value: t.compare.value, caption: t.compare.caption, hint: t.compare.hint }}
          />
        </div>
      </div>
    </section>
  )
}
