import type { LabExperiment } from '@/content/lab'
import type { Dictionary } from '@/lib/i18n'
import { cx } from '@/lib/design/cx'

// The bill of an experiment (BRIEF §04): its frame rate as measured, the
// JavaScript it loads once started, and the GPU it needs. Where it has not
// been measured yet, only the GPU.

export function Budget({ experiment, t, className }: { experiment: LabExperiment; t: Dictionary['lab']; className?: string }) {
  const { budget, tier } = experiment
  const parts = [
    ...(budget ? [`${budget.fps} ${t.budget.fps}`, `${budget.kb} ${t.budget.kb}`] : []),
    t.budget.tier[tier],
  ]
  return (
    <p className={cx('mono m-0 text-[0.8125rem] tabular-nums text-ink-muted', className)}>
      <span className="sr-only">{t.budgetLabel}: </span>
      {parts.join(' · ')}
    </p>
  )
}
