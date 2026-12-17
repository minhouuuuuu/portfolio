import NextLink from 'next/link'
import type { ReactNode } from 'react'
import { TagList } from './Tag'

// A project or an experiment on the wall. The title is the only link; its
// ::after covers the card, so the whole card is clickable with one tab stop
// and one name for screen readers. The focus ring goes round the card.
// Hovering draws the title's ink line and lifts the media (MediaPlane).

export interface CardProps {
  href: string
  title: string
  /** Usually a MediaPlane. */
  media: ReactNode
  /** Usually an Eyebrow with the card's number. */
  eyebrow?: ReactNode
  /** Role and year, set as UI text. */
  meta?: string
  tags?: ReactNode[]
  headingLevel?: 2 | 3
}

export function Card({ href, title, media, eyebrow, meta, tags, headingLevel = 3 }: CardProps) {
  const Heading = headingLevel === 2 ? 'h2' : 'h3'
  return (
    <article className="group relative grid content-start gap-4 has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-8 has-[a:focus-visible]:outline-ink">
      {media}
      <div className="grid gap-2">
        {eyebrow}
        <Heading className="serif m-0 text-h3">
          <NextLink
            href={href}
            className="ink-line [--ink-rest:transparent] group-hover:[background-size:100%_1px,100%_1px] focus-visible:outline-none after:absolute after:inset-0"
          >
            {title}
          </NextLink>
        </Heading>
        {meta ? <p className="ui m-0 text-ink-muted">{meta}</p> : null}
        {tags?.length ? <TagList items={tags} /> : null}
      </div>
    </article>
  )
}
