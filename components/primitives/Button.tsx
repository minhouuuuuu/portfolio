import NextLink from 'next/link'
import type { ComponentPropsWithoutRef, ReactNode } from 'react'
import { cx } from '@/lib/design/cx'
import { Sorts } from './Sorts'

// An action, or a link that reads as one (the CV download). It renders a
// <button>, a client-side link for internal pages, or a plain <a> for files
// and other sites. Pressing gives a little (the `press` utility, tokens from
// lib/motion.ts); the focus ring is the global one.

export type ButtonVariant = 'solid' | 'outline' | 'quiet'

const variants: Record<ButtonVariant, string> = {
  /** Paper on ink, 17.4:1; it lightens to ink-muted on hover, still 6.8:1. */
  solid: 'rounded-pill px-5 bg-ink text-paper-raised not-disabled:hover:bg-ink-muted',
  outline: 'rounded-pill px-5 border border-control-border text-ink not-disabled:hover:border-ink',
  /** Text only, for a secondary action next to a solid one. */
  quiet: 'text-ink ink-line [--ink-rest:transparent]',
}

interface Common {
  variant?: ButtonVariant
  className?: string
  children: ReactNode
}

type AsButton = Common & Omit<ComponentPropsWithoutRef<'button'>, 'className' | 'children'> & { href?: undefined }
type AsLink = Common & Omit<ComponentPropsWithoutRef<'a'>, 'className' | 'children' | 'href'> & { href: string }

export type ButtonProps = AsButton | AsLink

/** Pages of this site go through the router; files and other sites don't. */
function isInternal(href: string, download: unknown) {
  return (href.startsWith('/') || href.startsWith('#')) && !download && !/\.[a-z0-9]+$/i.test(href)
}

/** The classes of a button, for an element that is not a Button (TrackedLink). */
export function buttonClasses(variant: ButtonVariant = 'solid', className?: string) {
  return cx(
    'press ui inline-flex min-h-10 items-center justify-center gap-2 select-none',
    'disabled:cursor-not-allowed disabled:opacity-50',
    variants[variant],
    className,
  )
}

export function Button(props: ButtonProps) {
  const { variant = 'solid', className } = props
  const classes = buttonClasses(variant, className)
  // A pill is pulled by the pointer as a whole, its label a little further;
  // a quiet button is only its label (D-058).
  const magnet = variant === 'quiet' ? '' : 'shape'
  const children = <Sorts>{props.children}</Sorts>

  if (props.href !== undefined) {
    const { href, variant: _v, className: _c, children: _ch, ...rest } = props
    if (isInternal(href, rest.download)) {
      return (
        <NextLink href={href} className={classes} data-magnet={magnet} {...rest}>
          {children}
        </NextLink>
      )
    }
    return (
      <a href={href} className={classes} data-magnet={magnet} {...rest}>
        {children}
      </a>
    )
  }

  const { variant: _v, className: _c, children: _ch, type = 'button', ...rest } = props
  return (
    <button type={type} className={classes} data-magnet={magnet} {...rest}>
      {children}
    </button>
  )
}
