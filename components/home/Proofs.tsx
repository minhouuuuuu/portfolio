import { Card } from '@/components/primitives/Card'
import { Eyebrow } from '@/components/primitives/Eyebrow'
import { MediaPlane } from '@/components/primitives/MediaPlane'
import { proofs, type Project } from '@/content/projects'
import { localePath, type Dictionary, type Lang } from '@/lib/i18n'
import { cx } from '@/lib/design/cx'
import { ProofsMotion } from './ProofsMotion'

// 03, the Proofs (BRIEF §03): the six projects as sheets pinned on the wall,
// off a straight grid, each at one of three depths for the parallax. Every
// card is a plain link with its picture in the server HTML; the print, the
// parallax and the handoff come with ProofsMotion.

/** Where each card sits on the 12 columns of the wall, and its depth. */
const wall = [
  { place: 'md:col-start-1 md:col-span-7', depth: 1 },
  { place: 'md:col-start-9 md:col-span-4 md:mt-[14vw]', depth: 2 },
  { place: 'md:col-start-3 md:col-span-5', depth: 0 },
  { place: 'md:col-start-9 md:col-span-4 md:mt-[8vw]', depth: 1 },
  { place: 'md:col-start-1 md:col-span-5 md:mt-[4vw]', depth: 2 },
  { place: 'md:col-start-7 md:col-span-6 md:mt-[12vw]', depth: 0 },
] as const

const RATIO = '3 / 2'
const SIZES = '(min-width: 48rem) 55vw, 100vw'

export function ProofMedia({ project, lang, t, sizes = SIZES, preload }: { project: Project; lang: Lang; t: Dictionary['proofs']; sizes?: string; preload?: boolean }) {
  const media = project.media[0]
  if (media) return <MediaPlane ratio={RATIO} plane={project.slug} src={media.src} alt={media.alt[lang]} sizes={sizes} preload={preload} />
  // No public picture yet (Our Future, D-008): a set plate in its place.
  return (
    <figure className="m-0">
      <div data-plane={project.slug} className="proof-plate relative grid grid-rows-[1fr_auto] gap-3 overflow-hidden rounded-card bg-paper-raised p-[6%]" style={{ aspectRatio: RATIO }}>
        <p className="serif m-0 self-end text-h3">{project.title}</p>
        <p className="ui m-0 max-w-[30ch] text-ink-muted">{t.privatePlate}</p>
      </div>
    </figure>
  )
}

export function Proofs({ lang, t, motionLabels }: { lang: Lang; t: Dictionary['proofs']; motionLabels: { open: string } }) {
  return (
    <section id="work" aria-labelledby="work-title" className="py-section">
      {/* The old site's anchor, kept for links to /#projects (SITEMAP §3). */}
      <span id="projects" aria-hidden="true" />
      <header className="grid-page mb-16 gap-y-4">
        <Eyebrow index="03" className="col-span-full">
          {t.eyebrow}
        </Eyebrow>
        <h2 id="work-title" className="serif col-span-full m-0 text-h2">
          {t.title}
        </h2>
      </header>
      <ol className="proofs grid-page m-0 list-none gap-y-24 md:gap-y-12">
        {proofs.map((project, i) => (
          <li
            key={project.slug}
            id={`proof-${project.slug}`}
            data-proof={project.slug}
            data-depth={wall[i].depth}
            data-cursor={motionLabels.open}
            className={cx('col-span-full', wall[i].place)}
          >
            <Card
              href={localePath(lang, `/work/${project.slug}`)}
              handoff={project.slug}
              title={project.title}
              media={<ProofMedia project={project} lang={lang} t={t} />}
              eyebrow={<Eyebrow index={String(project.proof).padStart(2, '0')}>{String(project.year)}</Eyebrow>}
              lede={project.line?.[lang]}
              meta={project.credit ? `${project.role[lang]} · ${project.credit[lang]}` : project.role[lang]}
              tags={project.stack.slice(0, 4)}
            />
          </li>
        ))}
      </ol>
      <ProofsMotion />
    </section>
  )
}
