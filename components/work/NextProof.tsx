import NextLink from 'next/link'
import { Eyebrow } from '@/components/primitives/Eyebrow'
import { proofs, getProject } from '@/content/projects'
import { localePath, type Dictionary, type Lang } from '@/lib/i18n'

// The end of a case study (SITEMAP §6): the next project in the Proofs'
// order, the last leading back to the first; a page outside the Proofs leads
// to the first. An ink bar under it fills as the reader scrolls it into view,
// a CSS scroll-driven animation (work.css) with no script. Where the browser
// has none, or under reduced motion, the bar is simply drawn.

export function nextProof(slug: string) {
  const i = proofs.findIndex((p) => p.slug === slug)
  return proofs[(i + 1) % proofs.length]
}

export function NextProof({ slug, lang, t }: { slug: string; lang: Lang; t: Dictionary }) {
  const next = nextProof(slug)
  const project = getProject(next.slug)!
  return (
    <nav aria-label={t.work.next} className="next-proof grid-page gap-y-6 border-t border-rule pt-16 pb-section">
      <div className="col-span-full grid gap-4 md:col-span-9">
        <Eyebrow index={String(project.proof).padStart(2, '0')}>{t.work.next}</Eyebrow>
        <p className="serif m-0 text-h2">
          <NextLink href={localePath(lang, `/work/${project.slug}`)} className="ink-line [--ink-rest:transparent]">
            {project.title} <span aria-hidden="true">→</span>
          </NextLink>
        </p>
        {project.line ? <p className="serif m-0 max-w-[34ch] text-[1.375rem] leading-snug text-ink-muted">{project.line[lang]}</p> : null}
        <div className="next-ink" aria-hidden="true" />
      </div>
      <p className="ui col-span-full m-0">
        <NextLink href={localePath(lang, '/work')} prefetch={false} className="ink-line [--ink-rest:transparent]">
          {t.work.allWork} →
        </NextLink>
      </p>
    </nav>
  )
}
