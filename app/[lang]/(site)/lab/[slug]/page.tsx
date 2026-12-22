import type { Metadata } from 'next'
import Image from 'next/image'
import NextLink from 'next/link'
import { notFound } from 'next/navigation'
import { Eyebrow } from '@/components/primitives/Eyebrow'
import { TagList } from '@/components/primitives/Tag'
import { Budget } from '@/components/lab/Budget'
import { ExperimentPlayer } from '@/components/lab/ExperimentPlayer'
import { HeroShell } from '@/components/relief/HeroShell'
import { experiments, getExperiment, measuredOn, stackWords } from '@/content/lab'
import { projects } from '@/content/projects'
import { alternates, getDictionary, hasLocale, localePath, locales } from '@/lib/i18n'
import { socialMeta } from '@/lib/seo'

// An experiment on its own page (SITEMAP §2): its still, Start, its bill, a
// short note and the way back to the Press Room. It loads on the click, but
// for the two reliefs, which load like the home's hero, and the ones marked
// `autostart`, which start once the page has loaded (Flow Globe, D-057).

export const dynamicParams = false

export function generateStaticParams() {
  return locales.flatMap((lang) => experiments.map((e) => ({ lang, slug: e.slug })))
}

export async function generateMetadata({ params }: PageProps<'/[lang]/lab/[slug]'>): Promise<Metadata> {
  const { lang, slug } = await params
  const experiment = getExperiment(slug)
  if (!hasLocale(lang) || !experiment) return {}
  const { meta } = getDictionary(lang)
  const path = `/lab/${slug}`
  return {
    title: experiment.title,
    description: experiment.note[lang],
    alternates: alternates(lang, path),
    ...socialMeta({ lang, title: `${experiment.title} | Nguyễn Minh`, description: experiment.note[lang], locale: meta.ogLocale, path }),
  }
}

export default async function ExperimentPage({ params }: PageProps<'/[lang]/lab/[slug]'>) {
  const { lang, slug } = await params
  const experiment = getExperiment(slug)
  if (!hasLocale(lang) || !experiment) notFound()
  const t = getDictionary(lang)
  const index = experiments.indexOf(experiment) + 1
  return (
    <article className="grid-page gap-y-10 pt-28 pb-section">
      <NextLink href={localePath(lang, '/lab')} className="ui ink-line col-span-full justify-self-start [--ink-rest:transparent]">
        ← {t.lab.back}
      </NextLink>
      <header className="col-span-full grid gap-4 md:col-span-9">
        <Eyebrow index={String(index).padStart(2, '0')}>{t.lab.eyebrow}</Eyebrow>
        <h1 className="serif m-0 text-hero">{experiment.title}</h1>
        <p className="serif m-0 max-w-[36ch] text-h3">{experiment.note[lang]}</p>
      </header>
      {experiment.relief ? (
        // The relief engine draws on the site's canvas under this block, as
        // on the home, once the page has loaded; the inked name is its
        // fallback (no JS, low tier, no WebGL).
        <div className="lab-relief col-span-full">
          <HeroShell lang={lang} variant={experiment.relief} nameAs="p" />
        </div>
      ) : (
      <div className="col-span-full">
        <ExperimentPlayer
          slug={slug}
          needs={experiment.tier}
          words={stackWords(projects.map((p) => p.stack))}
          autostart={experiment.autostart}
          labels={{
            start: t.lab.start,
            stop: t.lab.stop,
            running: t.lab.running,
            stopped: t.lab.stopped,
            failed: t.lab.failed,
            tierNote: t.lab.tierNote,
          }}
        >
          <Image src={`/lab/${slug}.jpg`} alt={`${t.lab.poster}: ${experiment.title}`} fill sizes="100vw" preload className="object-cover" />
        </ExperimentPlayer>
      </div>
      )}
      <dl className="col-span-full grid gap-6 md:grid-cols-3">
        <div className="grid gap-1">
          <dt className="ui text-ink-muted">{t.lab.budgetLabel}</dt>
          <dd className="m-0">
            <Budget experiment={experiment} t={t.lab} className="text-[0.9375rem] text-ink" />
            <p className="ui m-0 mt-1 text-ink-muted">{measuredOn[lang]}</p>
          </dd>
        </div>
        <div className="grid gap-1">
          <dt className="ui text-ink-muted">{t.lab.stack}</dt>
          <dd className="m-0">
            <TagList items={[...experiment.stack]} variant="mono" />
          </dd>
        </div>
        <div className="grid gap-1">
          <dt className="ui text-ink-muted">{t.lab.use}</dt>
          <dd className="m-0">
            <p className="m-0">{experiment.hint[lang]}</p>
            {experiment.sound ? <p className="m-0 text-ink-muted">{t.lab.sound}</p> : null}
          </dd>
        </div>
      </dl>
    </article>
  )
}
