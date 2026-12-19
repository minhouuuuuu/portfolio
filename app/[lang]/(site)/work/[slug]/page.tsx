import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Eyebrow } from '@/components/primitives/Eyebrow'
import { TagList } from '@/components/primitives/Tag'
import { ProofMedia } from '@/components/home/Proofs'
import { HandoffBack } from '@/components/site/HandoffBack'
import { HandoffTarget } from '@/components/site/HandoffTarget'
import { getProject, pages } from '@/content/projects'
import { alternates, getDictionary, hasLocale, localePath, locales } from '@/lib/i18n'
import { socialMeta } from '@/lib/seo'

// A case study, minimal until slice S4 writes the template: the hero where
// the Proof's picture lands (lib/handoff.ts), the project's facts, and the
// way back.

export const dynamicParams = false

export function generateStaticParams() {
  return locales.flatMap((lang) => pages.map((p) => ({ lang, slug: p.slug })))
}

export async function generateMetadata({ params }: PageProps<'/[lang]/work/[slug]'>): Promise<Metadata> {
  const { lang, slug } = await params
  const project = getProject(slug)
  if (!hasLocale(lang) || !project) return {}
  const { meta } = getDictionary(lang)
  const path = `/work/${slug}`
  return {
    title: project.title,
    description: project.summary[lang],
    alternates: alternates(lang, path),
    ...socialMeta({ lang, title: `${project.title} | Nguyễn Minh`, description: project.summary[lang], locale: meta.ogLocale, path }),
  }
}

export default async function CaseStudy({ params }: PageProps<'/[lang]/work/[slug]'>) {
  const { lang, slug } = await params
  const project = getProject(slug)
  if (!hasLocale(lang) || !project || project.template === 'row') notFound()
  const t = getDictionary(lang)
  const home = localePath(lang, '/')

  return (
    <article className="grid-page gap-y-12 pt-28 pb-section">
      <HandoffBack slug={slug} href={`${home}#proof-${slug}`} className="ui ink-line col-span-full justify-self-start [--ink-rest:transparent]">
        ← {t.work.back}
      </HandoffBack>
      <header className="col-span-full grid gap-4 md:col-span-8">
        {project.proof ? <Eyebrow index={String(project.proof).padStart(2, '0')}>Proofs</Eyebrow> : null}
        <h1 className="serif m-0 text-hero">{project.title}</h1>
        {project.line ? <p className="serif m-0 max-w-[30ch] text-h3">{project.line[lang]}</p> : null}
      </header>
      <div className="col-span-full">
        <HandoffTarget slug={slug} home={home}>
          <ProofMedia project={project} lang={lang} t={t.proofs} sizes="100vw" preload />
        </HandoffTarget>
      </div>
      <dl className="col-span-full m-0 grid grid-cols-2 gap-6 md:col-span-6 md:grid-cols-3">
        <div className="grid gap-1">
          <dt className="ui text-ink-muted">{t.work.role}</dt>
          <dd className="m-0">{project.role[lang]}</dd>
        </div>
        <div className="grid gap-1">
          <dt className="ui text-ink-muted">{t.work.year}</dt>
          <dd className="mono m-0 text-body">{project.year}</dd>
        </div>
        {project.credit ? (
          <div className="grid gap-1">
            <dt className="ui text-ink-muted">{t.work.credit}</dt>
            <dd className="m-0">{project.credit[lang]}</dd>
          </div>
        ) : null}
        <div className="col-span-full grid gap-2">
          <dt className="ui text-ink-muted">{t.work.stack}</dt>
          <dd className="m-0">
            <TagList items={[...project.stack]} />
          </dd>
        </div>
      </dl>
      <div className="col-span-full grid content-start gap-6 md:col-span-5 md:col-start-8">
        <p className="m-0">{project.summary[lang]}</p>
        {project.url ? (
          <p className="m-0">
            <a href={project.url} className="ink-line" rel="noopener">
              {t.work.visit} <span className="sr-only">{t.chrome.externalHint}</span>↗
            </a>
          </p>
        ) : (
          <p className="ui m-0 text-ink-muted">{t.work.private}</p>
        )}
        <p className="ui m-0 text-ink-muted">{t.work.soon}</p>
      </div>
    </article>
  )
}
