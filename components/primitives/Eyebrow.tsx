import { cx } from '@/lib/design/cx'

// The numbered kicker above a section title: "03 — Proofs". The navigation
// stays in plain words; the printing vocabulary lives here (brief §6).

export function Eyebrow({ index, children, className }: { index?: string; children: string; className?: string }) {
  return (
    <p className={cx('ui text-ink-muted', className)}>
      {index ? (
        <>
          <span className="mono">{index}</span> — {children}
        </>
      ) : (
        children
      )}
    </p>
  )
}
