import NextLink from 'next/link'
import { Sorts } from '@/components/primitives/Sorts'
import { Eyebrow } from '@/components/primitives/Eyebrow'
import { LabCard } from '@/components/lab/LabCard'
import { experiments } from '@/content/lab'
import { localePath, type Dictionary, type Lang } from '@/lib/i18n'

// Section 04 of the home (SITEMAP §3): three experiments of the Press Room as
// stills with their bill, and the way to the rest. Server-rendered, lazy
// pictures, no script: the experiments weigh nothing on the home.

const ON_HOME = 3

export function PressRoom({ lang, t }: { lang: Lang; t: Dictionary['lab'] }) {
  return (
    <section id="lab" aria-labelledby="lab-title" className="py-section">
      <header className="grid-page mb-16 gap-y-4">
        <Eyebrow index="04" className="col-span-full">
          {t.eyebrow}
        </Eyebrow>
        <h2 id="lab-title" className="serif col-span-full m-0 text-h2">
          {t.homeTitle}
        </h2>
      </header>
      <ol className="grid-page m-0 list-none gap-y-16">
        {experiments.slice(0, ON_HOME).map((e, i) => (
          <li key={e.slug} className="col-span-full md:col-span-4">
            <LabCard experiment={e} index={i + 1} lang={lang} t={t} sizes="(min-width: 48rem) 30vw, 100vw" />
          </li>
        ))}
      </ol>
      <p className="ui grid-page mt-12">
        <NextLink href={localePath(lang, '/lab')} className="ink-line col-span-full justify-self-start [--ink-rest:transparent]" data-magnet="">
          <span data-magnet-label="">
            <Sorts>{t.all}</Sorts> <span aria-hidden="true">→</span>
          </span>
        </NextLink>
      </p>
    </section>
  )
}
