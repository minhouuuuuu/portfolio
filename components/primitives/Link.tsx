import NextLink from 'next/link'
import type { ComponentPropsWithoutRef, ReactNode } from 'react'
import { cx } from '@/lib/design/cx'

// A link in running text, or a small UI link (chrome, footer). The ink line
// draws in from the left on hover (`ink-line` in tokens.css). Links to other
// sites carry an arrow, and screen readers hear where they go.

export type LinkVariant = 'inline' | 'ui'

export type LinkProps = Omit<ComponentPropsWithoutRef<'a'>, 'href' | 'className' | 'children'> & {
  href: string
  variant?: LinkVariant
  className?: string
  /** What screen readers hear after a link to another site, in the page's language. */
  externalHint?: string
  children: ReactNode
}

const variants: Record<LinkVariant, string> = {
  inline: 'ink-line',
  /** UI links sit where links are expected, so no resting rule. */
  ui: 'ui ink-line [--ink-rest:transparent]',
}

export function Link({ href, variant = 'inline', className, externalHint = '(another site)', children, ...rest }: LinkProps) {
  const external = /^https?:\/\//.test(href)
  const internal = !external && !rest.download && !/\.[a-z0-9]+$/i.test(href) && !href.startsWith('mailto:')
  const classes = cx(variants[variant], className)

  if (internal) {
    return (
      <NextLink href={href} className={classes} {...rest}>
        {children}
      </NextLink>
    )
  }
  return (
    <a href={href} className={classes} {...rest}>
      {children}
      {external ? (
        <>
          <span aria-hidden="true"> ↗</span>
          <span className="sr-only"> {externalHint}</span>
        </>
      ) : null}
    </a>
  )
}
