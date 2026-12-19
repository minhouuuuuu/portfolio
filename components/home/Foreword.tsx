import { Eyebrow } from '@/components/primitives/Eyebrow'
import type { Dictionary } from '@/lib/i18n'
import { InkReveal } from './InkReveal'

// 02, the Foreword (BRIEF §02): where the site says what Minh does, in three
// sentences of the display serif. The text is complete in the server HTML;
// the ink reveal only plays for lines still below the fold once the page is
// interactive (InkReveal).

export function Foreword({ t }: { t: Dictionary['foreword'] }) {
  return (
    <section id="foreword" aria-labelledby="foreword-title" className="grid-page py-section">
      <div className="col-span-full grid gap-8 md:col-start-3 md:col-end-12">
        <Eyebrow index="02">{t.eyebrow}</Eyebrow>
        <h2 id="foreword-title" data-ink="" className="serif m-0 max-w-[16ch] text-h2">
          {t.title}
        </h2>
        <div className="grid max-w-[34ch] gap-6 md:ml-[16%]">
          {t.body.map((sentence) => (
            <p key={sentence} data-ink="" className="serif m-0 text-h3">
              {sentence}
            </p>
          ))}
        </div>
      </div>
      <InkReveal root="foreword" />
    </section>
  )
}
