import Image from 'next/image'
import NextLink from 'next/link'
import type { LabExperiment } from '@/content/lab'
import { localePath, type Dictionary, type Lang } from '@/lib/i18n'
import { Budget } from './Budget'

// An experiment on a wall of the Press Room: its still, its title and its
// bill. Nothing runs here; the experiment starts on its own page. As in
// Card, the title's ::after covers the card: one link, one tab stop.

const LINK =
  'ink-line [--ink-rest:transparent] group-hover:[background-size:100%_1px,100%_1px] focus-visible:outline-none after:absolute after:inset-0'

export function LabCard({
  experiment,
  index,
  lang,
  t,
  sizes,
  headingLevel = 3,
  preload = false,
}: {
  experiment: LabExperiment
  index: number
  lang: Lang
  t: Dictionary['lab']
  sizes: string
  headingLevel?: 2 | 3
  /** The first still on a page, likely its largest paint. */
  preload?: boolean
}) {
  const Heading = headingLevel === 2 ? 'h2' : 'h3'
  return (
    <article className="group relative grid content-start gap-3 has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-8 has-[a:focus-visible]:outline-ink">
      <div className="lab-poster relative aspect-[16/10] overflow-hidden rounded-card bg-paper-raised">
        <Image src={`/lab/${experiment.slug}.jpg`} alt="" fill sizes={sizes} preload={preload} className="object-cover" />
      </div>
      <p className="ui m-0 text-ink-muted">{String(index).padStart(2, '0')}</p>
      <Heading className="serif m-0 text-h3">
        <NextLink href={localePath(lang, `/lab/${experiment.slug}`)} className={LINK}>
          {experiment.title}
        </NextLink>
      </Heading>
      <Budget experiment={experiment} t={t} />
    </article>
  )
}
