import type { ReactNode } from 'react'
import { cx } from '@/lib/design/cx'

// A picture mounted in a relief frame (BRIEF §/work/[slug] 3): a raised mat
// with a bevel cut into it, lit from the upper left like the relief. All in
// CSS (work.css): the frame stays when WebGL doesn't, and costs nothing.

export function Frame({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cx('frame', className)}>{children}</div>
}
