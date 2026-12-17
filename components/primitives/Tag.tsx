import type { ReactNode } from 'react'
import { cx } from '@/lib/design/cx'

// Metadata that does nothing when pressed: a role, a stack, a year. The mono
// variant is the budget badge of the Press Room (fps, KB, GPU tier). Its
// outline is a decorative rule: the text carries the meaning.

export type TagVariant = 'label' | 'mono'

const variants: Record<TagVariant, string> = {
  label: 'font-sans uppercase text-tag text-ink-muted',
  mono: 'mono text-ink border border-rule rounded-pill px-2 py-0.5',
}

export function Tag({ variant = 'label', className, children }: { variant?: TagVariant; className?: string; children: ReactNode }) {
  return <span className={cx('inline-flex items-center', variants[variant], className)}>{children}</span>
}

/** A list of tags, read as a list by screen readers. */
export function TagList({ items, variant, label }: { items: ReactNode[]; variant?: TagVariant; label?: string }) {
  return (
    <ul className="flex flex-wrap gap-x-3 gap-y-1" aria-label={label}>
      {items.map((item, i) => (
        <li key={i}>
          <Tag variant={variant}>{item}</Tag>
        </li>
      ))}
    </ul>
  )
}
