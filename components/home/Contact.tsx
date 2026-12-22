import { buttonClasses } from '@/components/primitives/Button'
import { Eyebrow } from '@/components/primitives/Eyebrow'
import { Link } from '@/components/primitives/Link'
import { Sorts } from '@/components/primitives/Sorts'
import { HanoiSentence } from '@/components/relief/HanoiClock'
import { TrackedLink } from '@/components/site/TrackedLink'
import { cv, person } from '@/content/site'
import { locales, type Dictionary, type Lang } from '@/lib/i18n'
import { CopyEmail } from './CopyEmail'

// Section 08 of the home, "Imprint" (SITEMAP §3, ART_DIRECTION §8): one big
// sentence, the email copied in one click, the CVs downloaded in one click,
// the time in Hanoi and the status of D-006. No guestbook (D-009). Two small
// islands: the copy button and the tracked CV links; the rest is server HTML.

const socials = [
  { href: person.links.github, label: 'GitHub' },
  { href: person.links.linkedin, label: 'LinkedIn' },
  { href: person.links.instagram, label: 'Instagram' },
]

export function Contact({ lang, t, externalHint }: { lang: Lang; t: Dictionary['contact']; externalHint: string }) {
  return (
    <section id="contact" aria-labelledby="contact-title" className="py-section">
      <header className="grid-page mb-16 gap-y-4">
        <Eyebrow index="08" className="col-span-full">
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
          <section className="grid gap-3" aria-labelledby="contact-cv">
            <h3 id="contact-cv" className="ui m-0 text-ink-muted">
              {t.cv}
            </h3>
            <ul className="m-0 flex list-none flex-wrap gap-3 p-0">
              {/* The CV of the page's language first. */}
              {[lang, ...locales.filter((l) => l !== lang)].map((l) => (
                <li key={l}>
                  <TrackedLink
                    href={cv[l]}
                    hrefLang={l}
                    type="application/pdf"
                    event={{ name: 'cv_download', locale: l }}
                    className={buttonClasses('outline')}
                    data-magnet="shape"
                  >
                    <Sorts>{`${t.cv} ${l.toUpperCase()}`}</Sorts>
                    <span aria-hidden="true">↓</span>
                    <span className="sr-only"> {t.pdf}</span>
                  </TrackedLink>
                </li>
              ))}
            </ul>
          </section>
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
