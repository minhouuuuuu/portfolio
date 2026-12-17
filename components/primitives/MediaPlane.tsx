import Image, { type StaticImageData } from 'next/image'
import type { ReactNode } from 'react'
import { cx } from '@/lib/design/cx'
import { PlaneVideo, type PlaneVideoLabels } from './PlaneVideo'

// The media of a card or a case study, in a box of fixed ratio so the page
// never shifts when it loads. Phase 4 doubles it with a WebGL plane (the
// halftone print, D-011): the scene manager finds the box by its
// `data-plane` attribute, reads its rect once a frame and draws over it.
// Without WebGL, the DOM media is the final picture.

interface Common {
  /** CSS aspect ratio, `width / height`. */
  ratio: string
  /** What the scene manager calls this plane, e.g. a project slug. */
  plane?: string
  caption?: ReactNode
  className?: string
}

interface ImageMedia {
  kind?: 'image'
  src: string | StaticImageData
  alt: string
  /** The `sizes` of a fluid image: how wide it shows at each breakpoint. */
  sizes: string
  /** Only for an image that is the LCP element. */
  preload?: boolean
}

interface VideoMedia {
  kind: 'video'
  sources: { src: string; type: 'video/mp4' | 'video/webm' }[]
  /** An AVIF still, shown until the video plays and under reduced motion. */
  poster: string
  /** What the video shows, for screen readers. */
  label: string
  /** The play and pause button, in the page's language. */
  labels?: PlaneVideoLabels
}

export type MediaPlaneProps = Common & (ImageMedia | VideoMedia)

export function MediaPlane(props: MediaPlaneProps) {
  const { ratio, plane, caption, className } = props
  return (
    <figure className={cx('m-0 grid gap-2', className)}>
      <div
        data-plane={plane ?? ''}
        className={cx(
          'relative overflow-hidden rounded-card bg-paper-raised',
          // In a card, the sheet lifts off the wall under the pointer: its
          // shadow falls away from the light, to the lower right.
          'transition-shadow duration-(--motion-ui) ease-reveal group-hover:shadow-lift motion-reduce:transition-none',
        )}
        style={{ aspectRatio: ratio }}
      >
        {props.kind === 'video' ? (
          <PlaneVideo sources={props.sources} poster={props.poster} label={props.label} labels={props.labels} />
        ) : (
          <Image src={props.src} alt={props.alt} fill sizes={props.sizes} preload={props.preload} className="object-cover" />
        )}
      </div>
      {caption ? <figcaption className="ui text-ink-muted">{caption}</figcaption> : null}
    </figure>
  )
}
