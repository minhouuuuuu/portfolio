import NextLink from 'next/link'
import { Children, type ComponentPropsWithoutRef, type ReactNode } from 'react'
import { cx } from '@/lib/design/cx'
import { Sorts } from './Sorts'

// A filter of the Index: a label and, often, a count. With `href` it is a
// link, marked as the current page when selected, so filters work without
// JavaScript (ART_DIRECTION §8). Without it, a toggle button that a client
// component wires up. No hooks here, so it renders on either side.

interface Common {
  label: ReactNode
  count?: number
  /** Read after the count by screen readers: "4 projects". */
  countLabel?: string
  selected?: boolean
  className?: string
}

type AsLink = Common & { href: string }
type AsButton = Common &
  Omit<ComponentPropsWithoutRef<'button'>, 'className' | 'children' | 'aria-pressed'> & { href?: undefined }

export type PillProps = AsLink | AsButton

export function Pill(props: PillProps) {
  const { label, count, countLabel, selected = false, className } = props
  const classes = cx(
    'press ui inline-flex min-h-8 items-center gap-2 rounded-pill border px-3 no-underline',
    'disabled:cursor-not-allowed disabled:opacity-50',
    selected ? 'border-ink bg-ink text-paper-raised' : 'border-control-border text-ink not-disabled:hover:border-ink',
    className,
  )
  const content = (
    <>
      <span>
        <Sorts>{label}</Sorts>
      </span>
      {/* A space, so screen readers say "Client 4", not "Client4". Flex drops it on screen. */}
      {count !== undefined ? ' ' : null}
      {count !== undefined ? (
        <span className={cx('mono', selected ? 'text-paper-raised' : 'text-ink-muted')}>
          {count}
          {countLabel ? <span className="sr-only"> {countLabel}</span> : null}
        </span>
      ) : null}
    </>
  )

  if (props.href !== undefined) {
    return (
      <NextLink href={props.href} className={classes} aria-current={selected ? 'page' : undefined} data-magnet="shape">
        {content}
      </NextLink>
    )
  }
  const { label: _l, count: _c, countLabel: _cl, selected: _s, className: _cn, type = 'button', ...rest } = props
  return (
    <button type={type} className={classes} aria-pressed={selected} data-magnet="shape" {...rest}>
      {content}
    </button>
  )
}

/**
 * Pills that belong together. Filters made of links are navigation; toggle
 * buttons are a group. Either way the label names the set.
 */
export function PillGroup({ label, kind = 'group', children }: { label: string; kind?: 'group' | 'nav'; children: ReactNode }) {
  const list = (
    <ul className="flex flex-wrap gap-2">
      {Children.map(children, (pill) => (
        <li>{pill}</li>
      ))}
    </ul>
  )
  return kind === 'nav' ? (
    <nav aria-label={label}>{list}</nav>
  ) : (
    <div role="group" aria-label={label}>
      {list}
    </div>
  )
}
