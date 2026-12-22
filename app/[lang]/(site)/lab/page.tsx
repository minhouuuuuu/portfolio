import type { Metadata } from 'next'
import Image from 'next/image'
import NextLink from 'next/link'
import { notFound } from 'next/navigation'
import { Eyebrow } from '@/components/primitives/Eyebrow'
import { ExperimentPlayer } from '@/components/lab/ExperimentPlayer'
import { LabCard } from '@/components/lab/LabCard'
import { experiments, getExperiment, measuredOn, notes, stackWords } from '@/content/lab'
import { projects } from '@/content/projects'
import { alternates, getDictionary, hasLocale, localePath, locales } from '@/lib/i18n'
import { socialMeta } from '@/lib/seo'

// The Press Room (BRIEF §04, SITEMAP §2): every experiment as a still with
// its bill, each starting on its own page. One runs here, full width, once
// it is on screen and the page is idle (D-055): the physics, as on the old
// site, in the paper's colours.

const LIVE = 'physics-particles'

export const dynamicParams = false

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }))
}

export async function generateMetadata({ params }: PageProps<'/[lang]/lab'>): Promise<Metadata> {
  const { lang } = await params
  if (!hasLocale(lang)) return {}
  const { meta, lab } = getDictionary(lang)
  return {
    title: lab.title,
    description: lab.description,
    alternates: alternates(lang, '/lab'),
    ...socialMeta({ lang, title: `${lab.title} | Nguyễn Minh`, description: lab.description, locale: meta.ogLocale, path: '/lab' }),
  }
}

export default async function LabPage({ params }: PageProps<'/[lang]/lab'>) {
  const { lang } = await params
  if (!hasLocale(lang)) notFound()
  const t = getDictionary(lang)
  const live = getExperiment(LIVE)!
  return (
    <div className="pt-28 pb-section">
      <p className="grid-page mb-10">
        <NextLink href={`${localePath(lang, '/')}#lab`} className="ui ink-line col-span-full justify-self-start [--ink-rest:transparent]">
          ← {t.lab.backHome}
        </NextLink>
      </p>
      <header className="grid-page mb-16 gap-y-4">
        <Eyebrow className="col-span-full">{t.lab.eyebrow}</Eyebrow>
        <h1 className="serif col-span-full m-0 text-hero">{t.lab.title}</h1>
        <p className="serif col-span-full m-0 max-w-[34ch] text-h3">{t.lab.intro}</p>
      </header>
      <section aria-labelledby="lab-live" className="grid-page mb-section gap-y-4">
        <div className="col-span-full">
          <ExperimentPlayer
            slug={LIVE}
            needs={live.tier}
            words={stackWords(projects.map((p) => p.stack))}
            autostart
            labels={{
              start: t.lab.start,
              stop: t.lab.stop,
              running: t.lab.running,
              stopped: t.lab.stopped,
              failed: t.lab.failed,
              tierNote: t.lab.tierNote,
            }}
          >
            <Image src={`/lab/${LIVE}.jpg`} alt={`${t.lab.poster}: ${live.title}`} fill sizes="100vw" className="object-cover" />
          </ExperimentPlayer>
        </div>
        <h2 id="lab-live" className="serif col-span-full m-0 text-h3 md:col-span-6">
          <NextLink href={localePath(lang, `/lab/${LIVE}`)} className="ink-line [--ink-rest:transparent]">
            {live.title}
          </NextLink>
        </h2>
        <p className="col-span-full m-0 md:col-span-6 md:justify-self-end">{live.hint[lang]}</p>
      </section>
      <ol className="grid-page m-0 list-none gap-y-16">
        {experiments.map((e, i) => (
          <li key={e.slug} className="col-span-full md:col-span-6 lg:col-span-4">
            <LabCard experiment={e} index={i + 1} lang={lang} t={t.lab} headingLevel={2} preload={i === 0} sizes="(min-width: 64rem) 30vw, (min-width: 48rem) 45vw, 100vw" />
          </li>
        ))}
      </ol>
      <p className="ui grid-page mt-16 text-ink-muted">
        <span className="col-span-full">{measuredOn[lang]}</span>
      </p>
      <section aria-labelledby="lab-notes" className="grid-page mt-section gap-y-10">
        <h2 id="lab-notes" className="serif col-span-full m-0 text-h2">
          {t.lab.notes}
        </h2>
        {notes.map((n) => (
          <article key={n.id} id={n.id} className="col-span-full grid scroll-mt-28 gap-4 border-t border-rule pt-6 md:col-span-8 md:col-start-3">
            <p className="ui m-0 text-ink-muted">{n.date[lang]}</p>
            <h3 className="serif m-0 text-h3">{n.title[lang]}</h3>
            {n.body[lang].map((para) => (
              <p key={para.slice(0, 24)} className="m-0 max-w-[62ch]">
                {para}
              </p>
            ))}
          </article>
        ))}
      </section>
    </div>
  )
}
