import { Eyebrow } from '@/components/primitives/Eyebrow'
import { Link } from '@/components/primitives/Link'
import { Sorts } from '@/components/primitives/Sorts'
import { HanoiSentence } from '@/components/relief/HanoiClock'
import { person } from '@/content/site'
import type { Dictionary } from '@/lib/i18n'
import { CopyEmail } from './CopyEmail'

// Section 09 of the home, "Imprint" (SITEMAP §3, ART_DIRECTION §8): one big
// sentence, the email copied in one click, the time
// in Hanoi and where Minh is based (D-067). No guestbook (D-009), no CV. One
// small island, the copy button; the rest is server HTML.

const socials = [
  { href: person.links.github, label: 'GitHub' },
  { href: person.links.linkedin, label: 'LinkedIn' },
  { href: person.links.instagram, label: 'Instagram' },
]

export function Contact({ t, externalHint }: { t: Dictionary['contact']; externalHint: string }) {
  return (
    <section id="contact" aria-labelledby="contact-title" className="py-section">
      <header className="grid-page mb-16 gap-y-4">
        <Eyebrow index="09" className="col-span-full">
          {t.eyebrow}
        </Eyebrow>
        <h2 id="contact-title" className="serif col-span-full m-0 text-h2 text-balance md:col-span-10">
          {t.title}
        </h2>
      </header>

      <div className="grid-page gap-y-12">
        <div className="col-span-full grid content-start gap-6 md:col-span-7">
          <p className="contact-status ui m-0">
            <span className="contact-status-dot" aria-hidden="true" />
            {t.status}
          </p>
          <CopyEmail email={person.email} labels={{ copy: t.copy, copied: t.copied, announce: t.announce, mailApp: t.mailApp }} />
          <div className="grid gap-1 text-ink-muted">
            <HanoiSentence className="m-0" template={t.time} fallback={t.timeFallback} />
            <p className="m-0">{t.terms}</p>
          </div>
        </div>

        <div className="col-span-full grid content-start gap-8 md:col-span-4 md:col-start-9">
          <section className="grid gap-3" aria-labelledby="contact-elsewhere">
            <h3 id="contact-elsewhere" className="ui m-0 text-ink-muted">
              {t.elsewhere}
            </h3>
            <ul className="m-0 flex list-none flex-wrap gap-x-6 gap-y-2 p-0">
              {socials.map((s) => (
                <li key={s.href}>
                  <Link variant="ui" href={s.href} externalHint={externalHint}>
                    <Sorts>{s.label}</Sorts>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </section>
  )
}
