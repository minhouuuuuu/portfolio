import type { Excerpt as ExcerptData } from '@/content/case-studies'
import type { Lang } from '@/lib/i18n'

// A short code excerpt from the project, with what it shows.

const languages: Record<ExcerptData['lang'], string> = {
  php: 'PHP',
  html: 'HTML',
  ts: 'TypeScript',
  rules: 'Firestore rules',
}

export function Excerpt({ code, lang }: { code: ExcerptData; lang: Lang }) {
  return (
    <figure className="m-0 grid gap-2">
      <pre className="frame-code mono m-0 overflow-x-auto p-4 text-[0.8125rem]">
        <code>{code.source}</code>
      </pre>
      <figcaption className="ui text-ink-muted">
        <span className="mono">{languages[code.lang]}</span> · {code.note[lang]}
      </figcaption>
    </figure>
  )
}
