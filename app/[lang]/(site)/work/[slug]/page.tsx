import type { Metadata } from 'next'
import NextLink from 'next/link'
import { notFound } from 'next/navigation'
import type { ReactNode } from 'react'
import { Eyebrow } from '@/components/primitives/Eyebrow'
import { MediaPlane } from '@/components/primitives/MediaPlane'
import { TagList } from '@/components/primitives/Tag'
import { ProofMedia } from '@/components/home/Proofs'
import { HandoffBack } from '@/components/site/HandoffBack'
import { HandoffTarget } from '@/components/site/HandoffTarget'
import { JsonLd } from '@/components/site/JsonLd'
import { Excerpt } from '@/components/work/Excerpt'
import { Frame } from '@/components/work/Frame'
import { NextProof } from '@/components/work/NextProof'
import { withCode } from '@/components/work/Prose'
import { getCaseStudy, type Point } from '@/content/case-studies'
import { formatFigure, getProject, pages, type Project } from '@/content/projects'
import { alternates, getDictionary, hasLocale, localePath, locales, type Dictionary, type Lang } from '@/lib/i18n'
import { projectJsonLd, socialMeta, workImage } from '@/lib/seo'

// A case study (BRIEF §/work/[slug]). The hero is where a Proof's picture
// lands (lib/handoff.ts); then the facts, and, for a full case study, the
// brief, the craft, the engineering, the numbers and what I'd do
// differently, each numbered like the home's sections. A short page (ART,
// SALPA) keeps the pictures, the facts and the link (D-008). Both end on the
// next proof.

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
    ...socialMeta({
      lang,
      title: `${project.title} | Nguyễn Minh`,
      description: project.summary[lang],
      locale: meta.ogLocale,
      path,
      image: workImage(slug, project.media[0] ? `${project.title}, ${project.media[0].alt[lang]}` : project.title),
    }),
  }
}

export default async function CaseStudyPage({ params }: PageProps<'/[lang]/work/[slug]'>) {
  const { lang, slug } = await params
  const project = getProject(slug)
  if (!hasLocale(lang) || !project || project.template === 'row') notFound()
  const t = getDictionary(lang)
  const home = localePath(lang, '/')
  const study = project.template === 'full' ? getCaseStudy(slug) : undefined
  const more = project.media.slice(1)

  // Sections are numbered in the order they appear, as on the home.
  let n = 0
  const index = () => String(++n).padStart(2, '0')

  return (
    <>
      <JsonLd data={projectJsonLd(project, lang)} />
      <article className="grid-page gap-y-16 pt-28 pb-section">
        {project.proof ? (
          <HandoffBack slug={slug} href={`${home}#work-${slug}`} className="ui ink-line col-span-full justify-self-start [--ink-rest:transparent]">
            ← {t.work.back}
          </HandoffBack>
        ) : (
          // Outside the Proofs there is no card to fly back to.
          <NextLink href={localePath(lang, '/work')} className="ui ink-line col-span-full justify-self-start [--ink-rest:transparent]">
            ← {t.work.allWork}
          </NextLink>
        )}

        <header className="col-span-full grid gap-4 md:col-span-9">
          {project.proof ? <Eyebrow index={String(project.proof).padStart(2, '0')}>{t.proofs.eyebrow}</Eyebrow> : <Eyebrow>{t.work.additional}</Eyebrow>}
          {/* The card's title lands here and the focus follows it (lib/handoff.ts). */}
          <h1 className="serif m-0 text-hero focus:outline-none" tabIndex={-1} data-handoff-title="">
            {project.title}
          </h1>
          {project.line ? <p className="serif m-0 max-w-[30ch] text-h3">{project.line[lang]}</p> : null}
          <dl className="case-gist m-0 mt-4 grid gap-4">
            {([['role', project.role], ['problem', project.problem], ['result', project.result]] as const).map(([key, value]) =>
              value ? (
                <div key={key} className="grid gap-1 md:grid-cols-[8rem_1fr] md:items-baseline">
                  <dt className="ui text-ink-muted">{t.work[key]}</dt>
                  <dd className="m-0 max-w-[60ch]">{value[lang]}</dd>
                </div>
              ) : null,
            )}
          </dl>
        </header>

        <Frame className="col-span-full">
          <HandoffTarget slug={slug} home={home}>
            <ProofMedia project={project} lang={lang} t={t.proofs} sizes="(min-width: 48rem) 90vw, 100vw" preload />
          </HandoffTarget>
        </Frame>

        <Facts project={project} lang={lang} t={t} />

        {study ? (
          <>
            <Section id="brief" index={index()} title={t.work.sections.brief}>
              {study.brief[lang].map((p) => (
                <p key={p} className="m-0">
                  {withCode(p)}
                </p>
              ))}
              <p className="m-0 border-l border-rule pl-4">
                <span className="ui mr-2 text-ink-muted">{t.work.sections.forWho}</span>
                {withCode(study.forWho[lang])}
              </p>
            </Section>
            {more.length ? <Gallery project={project} lang={lang} t={t} index={index()} /> : null}
            {study.craft.length ? (
              <Section id="craft" index={index()} title={t.work.sections.craft}>
                <Points points={study.craft} lang={lang} />
              </Section>
            ) : null}
            <Section id="engineering" index={index()} title={t.work.sections.engineering}>
              <Points points={study.engineering} lang={lang} />
              {study.leftOut.length ? (
                <>
                  <h3 className="ui m-0 mt-8 text-ink-muted">{t.work.sections.leftOut}</h3>
                  <Points points={study.leftOut} lang={lang} level={4} />
                </>
              ) : null}
            </Section>
            {project.figures.length || study.measure ? (
              <Section id="numbers" index={index()} title={t.work.sections.numbers}>
                <Figures project={project} lang={lang} t={t} />
                {study.measure ? (
                  <div className="grid gap-3">
                    <h3 className="ui m-0 text-ink-muted">{t.work.sections.measure}</h3>
                    <p className="m-0">{withCode(study.measure[lang])}</p>
                  </div>
                ) : null}
              </Section>
            ) : null}
            {study.differently ? (
              <Section id="differently" index={index()} title={t.work.sections.differently}>
                <p className="serif m-0 text-[1.375rem] leading-snug">{withCode(study.differently[lang])}</p>
              </Section>
            ) : null}
          </>
        ) : more.length ? (
          <Gallery project={project} lang={lang} t={t} index={index()} />
        ) : null}
      </article>
      <NextProof slug={slug} lang={lang} t={t} />
    </>
  )
}

function Section({ id, index, title, children }: { id: string; index: string; title: string; children: ReactNode }) {
  return (
    <section aria-labelledby={`${id}-title`} className="col-span-full grid gap-6 md:grid-cols-12 md:gap-x-(--gutter)">
      <div className="grid content-start gap-3 md:col-span-4">
        <Eyebrow index={index}>{title}</Eyebrow>
        <h2 id={`${id}-title`} className="sr-only">
          {title}
        </h2>
      </div>
      <div className="grid max-w-[68ch] gap-6 md:col-span-8">{children}</div>
    </section>
  )
}

function Points({ points, lang, level = 3 }: { points: readonly Point[]; lang: Lang; level?: 3 | 4 }) {
  const Heading = level === 3 ? 'h3' : 'h4'
  return (
    <ol className="m-0 grid list-none gap-10 p-0">
      {points.map((p) => (
        <li key={p.title.en} className="grid gap-3">
          <Heading className="serif m-0 text-[1.375rem] leading-snug">{withCode(p.title[lang])}</Heading>
          <p className="m-0">{withCode(p.body[lang])}</p>
          {p.code ? <Excerpt code={p.code} lang={lang} /> : null}
        </li>
      ))}
    </ol>
  )
}

function Facts({ project, lang, t }: { project: Project; lang: Lang; t: Dictionary }) {
  return (
    <div className="col-span-full grid gap-10 md:grid-cols-12 md:gap-x-(--gutter)">
      <dl className="m-0 grid grid-cols-2 content-start gap-6 md:col-span-5">
        <div className="grid gap-1">
          <dt className="ui text-ink-muted">{t.work.year}</dt>
          <dd className="mono m-0 text-body">{project.year}</dd>
        </div>
        <div className="grid gap-1">
          <dt className="ui text-ink-muted">{t.work.credit}</dt>
          <dd className="m-0">{project.credit ? project.credit[lang] : project.types.includes('client') ? t.work.client : t.work.personal}</dd>
        </div>
        <div className="grid gap-1">
          <dt className="ui text-ink-muted">{t.work.links}</dt>
          <dd className="m-0">
            {project.url ? (
              <a href={project.url} className="ink-line" rel="noopener">
                {t.work.visit} <span className="sr-only">{t.chrome.externalHint}</span>↗
              </a>
            ) : (
              <span className="text-ink-muted">{t.work.private}</span>
            )}
          </dd>
        </div>
        <div className="col-span-full grid gap-2">
          <dt className="ui text-ink-muted">{t.work.stack}</dt>
          <dd className="m-0">
            <TagList items={[...project.stack]} />
          </dd>
        </div>
      </dl>
      <p className="serif m-0 max-w-[36ch] text-[1.375rem] leading-snug md:col-span-6 md:col-start-7">{project.summary[lang]}</p>
    </div>
  )
}

function Gallery({ project, lang, t, index }: { project: Project; lang: Lang; t: Dictionary; index: string }) {
  return (
    <section aria-labelledby="media-title" className="col-span-full grid gap-6">
      <Eyebrow index={index}>{t.work.sections.media}</Eyebrow>
      <h2 id="media-title" className="sr-only">
        {t.work.sections.media}
      </h2>
      <div className="grid gap-8 md:grid-cols-2">
        {project.media.slice(1).map((m) => (
          <Frame key={m.src}>
            <MediaPlane ratio="3 / 2" src={m.src} alt={m.alt[lang]} sizes="(min-width: 48rem) 45vw, 100vw" />
          </Frame>
        ))}
      </div>
    </section>
  )
}

function Figures({ project, lang, t }: { project: Project; lang: Lang; t: Dictionary }) {
  if (!project.figures.length) return null
  return (
    <dl className="m-0 grid gap-8 sm:grid-cols-2">
      {project.figures.map((f) => (
        <div key={f.label.en} className="grid content-start gap-2 border-t border-rule pt-4">
          <dt className="order-2 m-0">{f.label[lang]}</dt>
          <dd className="mono order-1 m-0 text-[2.5rem] leading-none">{formatFigure(f, lang)}</dd>
          {/* The CV is no longer public: its figures are shown without a source. */}
          {f.source.doc !== 'cv-2026-12' ? (
            <dd className="ui order-3 m-0 text-ink-muted">
              {t.work.source} {t.work.sources[f.source.doc]}
            </dd>
          ) : null}
        </div>
      ))}
    </dl>
  )
}
