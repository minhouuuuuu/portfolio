import NextLink from 'next/link'
import { Link } from '@/components/primitives/Link'
import { Sorts } from '@/components/primitives/Sorts'
import { HanoiClock } from '@/components/relief/HanoiClock'
import { Seal } from '@/components/relief/Seal'
import { cv, person } from '@/content/site'
import { getDictionary, localePath, type Lang } from '@/lib/i18n'
import { isPublished } from '@/lib/seo'
import { LangSwitch } from './LangSwitch'
import { Menu } from './Menu'
import { SoundToggle } from './SoundToggle'

// The fixed chrome in the four corners (BRIEF §6.01, SITEMAP §6): the seal
// home, the menu, "See all work", and the Hanoi clock with the sound toggle
// and the language link.

export function SiteChrome({ lang }: { lang: Lang }) {
  const t = getDictionary(lang)
  const home = localePath(lang, '/')
  // Pages built by later slices are linked already, without prefetch.
  const page = (path: string) => ({
    href: path.startsWith('/#') ? `${home}${path.slice(1)}` : localePath(lang, path),
    prefetch: isPublished(path) ? undefined : false,
  })
  const nav = [
    { ...page('/work'), label: t.nav.work },
    { ...page('/lab'), label: t.nav.lab },
    { ...page('/#about'), label: t.nav.about },
    { ...page('/#contact'), label: t.nav.contact },
  ]
  const work = page('/work')
  // Fixed at build time, like the rest of the static pages.
  const year = new Date().getFullYear()
  const socials = [
    { href: person.links.github, label: 'GitHub' },
    { href: person.links.linkedin, label: 'LinkedIn' },
    { href: person.links.instagram, label: 'Instagram' },
  ]

  return (
    <header className="chrome">
      <NextLink className="chrome-tl" href={home}>
        <Seal title={t.chrome.home} />
      </NextLink>

      {/* Without JavaScript the menu cannot open: its links show here instead
          (html:not(.js) in chrome.css). */}
      <nav className="chrome-nav ui" aria-label={t.chrome.navLabel}>
        <ul>
          {nav.map((l) => (
            <li key={l.href}>
              <NextLink className="ink-line [--ink-rest:transparent]" href={l.href} prefetch={l.prefetch}>
                <Sorts>{l.label}</Sorts>
              </NextLink>
            </li>
          ))}
        </ul>
      </nav>

      <Menu labels={{ open: t.chrome.menu, close: t.chrome.close, title: t.chrome.menu }}>
        <nav className="menu-nav" aria-label={t.chrome.navLabel}>
          <ol>
            {nav.map((l, i) => (
              <li key={l.href}>
                <NextLink className="menu-link serif" href={l.href} prefetch={l.prefetch}>
                  <span className="menu-link-index mono" aria-hidden="true">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <span className="menu-link-label ink-line [--ink-rest:transparent]">{l.label}</span>
                </NextLink>
              </li>
            ))}
          </ol>
        </nav>
        <div className="menu-meta mono">
          <section aria-labelledby="menu-email">
            <h2 id="menu-email" className="menu-meta-label">
              {t.contact.email}
            </h2>
            <p>
              <Link variant="ui" className="menu-meta-link" href={`mailto:${person.email}`}>
                {person.email}
              </Link>
            </p>
          </section>
          <section aria-labelledby="menu-cv">
            <h2 id="menu-cv" className="menu-meta-label">
              {t.contact.cv}
            </h2>
            <ul>
              {(['en', 'fr'] as const).map((l) => (
                <li key={l}>
                  <Link variant="ui" className="menu-meta-link" href={cv[l]} hrefLang={l} type="application/pdf">
                    <Sorts>{`${t.contact.cv} ${l.toUpperCase()}`}</Sorts>
                    <span className="sr-only"> {t.contact.pdf}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
          <section aria-labelledby="menu-elsewhere">
            <h2 id="menu-elsewhere" className="menu-meta-label">
              {t.contact.elsewhere}
            </h2>
            <ul>
              {socials.map((s) => (
                <li key={s.href}>
                  <Link variant="ui" className="menu-meta-link" href={s.href} externalHint={t.chrome.externalHint}>
                    <Sorts>{s.label}</Sorts>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </div>
        <p className="menu-colophon mono">
          <span>
            © {year} {person.name}
          </span>
          <span>{person.city[lang]}</span>
        </p>
      </Menu>

      <NextLink className="chrome-bl ui ink-line [--ink-rest:transparent]" href={work.href} prefetch={work.prefetch} data-magnet="">
        <span data-magnet-label="">
          <Sorts>{t.chrome.seeAllWork}</Sorts> <span aria-hidden="true">→</span>
        </span>
      </NextLink>

      <div className="chrome-br ui">
        <HanoiClock label={t.chrome.clock} />
        <SoundToggle label={t.chrome.sound} />
        <LangSwitch lang={lang} short={t.chrome.otherLanguage.short} name={t.chrome.otherLanguage.name} />
      </div>
    </header>
  )
}
