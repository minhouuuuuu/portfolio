import { Fragment, type ReactNode } from 'react'

// Case-study text keeps code names between backticks, as written. They are
// set in the mono, and nothing else is parsed.

export function withCode(text: string): ReactNode {
  const parts = text.split('`')
  if (parts.length < 3) return text
  return parts.map((part, i) =>
    i % 2 ? (
      <code key={i} className="mono rounded-kbd bg-paper-raised px-1 py-0.5 text-[0.85em]">
        {part}
      </code>
    ) : (
      <Fragment key={i}>{part}</Fragment>
    ),
  )
}
