import NextLink from 'next/link'
import { Sorts } from '@/components/primitives/Sorts'
import { Eyebrow } from '@/components/primitives/Eyebrow'
import { ProofMedia } from '@/components/home/Proofs'
import { HandoffLink } from '@/components/site/HandoffLink'
import { proofs, getProject } from '@/content/projects'
import { localePath, type Dictionary, type Lang } from '@/lib/i18n'
import { loopBack } from '@/lib/motion'
import { LoopBack, LoopLink } from './LoopBack'

// The end of a case study (SITEMAP §6): the next project in the Proofs'
// order, the last leading back to the first; a page outside the Proofs leads
// to the first. An ink bar under it fills as the reader scrolls it into view,
// a CSS scroll-driven animation (work.css) with no script.
//
// Below it, the loop (D-048, D-055): the next project's picture rises and
// grows, and scrolling on to the end of it opens that project, the picture
// landing on its hero (LoopBack). It is decoration over real links: without JS or under
// reduced motion it is not shown, and the three links above do the same in
// one click.

export function nextProof(slug: string) {
  const i = proofs.findIndex((p) => p.slug === slug)
  return proofs[(i + 1) % proofs.length]
}

export function NextProof({ slug, lang, t }: { slug: string; lang: Lang; t: Dictionary }) {
  const next = nextProof(slug)
  const project = getProject(next.slug)!
  const overview = `${localePath(lang, '/')}#work-${project.slug}`
  return (
    <div data-handoff-scope="">
      <nav aria-label={t.work.next} className="next-proof grid-page gap-y-6 border-t border-rule pt-16 pb-section">
        <div className="col-span-full grid gap-4 md:col-span-9">
          <Eyebrow index={String(project.proof).padStart(2, '0')}>{t.work.next}</Eyebrow>
          <p className="serif m-0 text-h2">
            <HandoffLink href={localePath(lang, `/work/${project.slug}`)} slug={project.slug} className="ink-line [--ink-rest:transparent]">
              <span data-handoff-title="">{project.title}</span> <span aria-hidden="true">→</span>
            </HandoffLink>
          </p>
          {project.line ? <p className="serif m-0 max-w-[34ch] text-[1.375rem] leading-snug text-ink-muted">{project.line[lang]}</p> : null}
          <div className="next-ink" aria-hidden="true" />
        </div>
        <ul className="ui col-span-full m-0 flex list-none flex-wrap gap-x-8 gap-y-3 p-0">
          <li>
            <LoopLink next={project.slug} href={overview} className="ink-line [--ink-rest:transparent]" data-magnet="">
              <span data-magnet-label="">
                <Sorts>{t.work.allProofs}</Sorts> <span aria-hidden="true">→</span>
              </span>
            </LoopLink>
          </li>
          <li>
            <NextLink href={localePath(lang, '/work')} className="ink-line [--ink-rest:transparent]" data-magnet="">
              <span data-magnet-label="">
                <Sorts>{t.work.allWork}</Sorts> <span aria-hidden="true">→</span>
              </span>
            </NextLink>
          </li>
        </ul>
      </nav>
      <div className="loop-runway" aria-hidden="true" data-loop={project.slug} style={{ height: `${loopBack.runway * 100}svh`, ['--from' as string]: loopBack.fromScale }}>
        <div className="loop-stage">
          <div className="loop-media">
            <ProofMedia project={project} lang={lang} t={t.proofs} sizes="(min-width: 48rem) 46vw, 80vw" />
          </div>
          <p className="serif m-0 text-h3" data-handoff-title="">
            {project.title}
          </p>
          <p className="ui m-0 text-ink-muted">{t.work.loopHint}</p>
          <div className="loop-bar">
            <span />
          </div>
        </div>
      </div>
      <LoopBack next={project.slug} href={localePath(lang, `/work/${project.slug}`)} />
    </div>
  )
}
