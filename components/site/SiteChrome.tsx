import NextLink from 'next/link'
import { Link } from '@/components/primitives/Link'
import { HanoiClock } from '@/components/relief/HanoiClock'
import { Seal } from '@/components/relief/Seal'
import { cv, person } from '@/content/site'
import { getDictionary, localePath, type Lang } from '@/lib/i18n'
import { isPublished } from '@/lib/seo'
import { BackstageToggle } from './Backstage'
import { LangSwitch } from './LangSwitch'
import { Menu } from './Menu'

// The fixed chrome in the four corners (BRIEF §6.01, SITEMAP §6): the seal
// home, the menu, "See all work", and the Hanoi clock with the language link.
// The sound toggle joins the bottom right in slice S13.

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
                {l.label}
              </NextLink>
            </li>
          ))}
        </ul>
      </nav>

      <Menu labels={{ open: t.chrome.menu, close: t.chrome.close, title: t.chrome.menu }}>
        <div className="grid-page gap-y-12">
          <nav className="col-span-full md:col-span-7" aria-label={t.chrome.navLabel}>
            <ul className="grid gap-1">
              {nav.map((l) => (
                <li key={l.href}>
                  <NextLink className="serif text-h2 ink-line [--ink-rest:transparent]" href={l.href} prefetch={l.prefetch}>
                    {l.label}
                  </NextLink>
                </li>
              ))}
            </ul>
          </nav>
          <div className="col-span-full grid content-start gap-8 md:col-span-4 md:col-start-9">
            <section className="grid gap-2" aria-labelledby="menu-email">
              <h2 id="menu-email" className="ui text-ink-muted">
                {t.contact.email}
              </h2>
              <p>
                <Link href={`mailto:${person.email}`}>{person.email}</Link>
              </p>
            </section>
            <section className="grid gap-2" aria-labelledby="menu-cv">
              <h2 id="menu-cv" className="ui text-ink-muted">
                {t.contact.cv}
              </h2>
              <ul className="flex gap-6">
                {(['en', 'fr'] as const).map((l) => (
                  <li key={l}>
                    <Link variant="ui" href={cv[l]} hrefLang={l} type="application/pdf">
                      {t.contact.cv} {l.toUpperCase()}
                      <span className="sr-only"> {t.contact.pdf}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
            <section className="grid gap-2" aria-labelledby="menu-elsewhere">
              <h2 id="menu-elsewhere" className="ui text-ink-muted">
                {t.contact.elsewhere}
              </h2>
              <ul className="flex flex-wrap gap-x-6 gap-y-2">
                {socials.map((s) => (
                  <li key={s.href}>
                    <Link variant="ui" href={s.href} externalHint={t.chrome.externalHint}>
                      {s.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </div>
      </Menu>

      <NextLink className="chrome-bl ui ink-line [--ink-rest:transparent]" href={work.href} prefetch={work.prefetch}>
        {t.chrome.seeAllWork} <span aria-hidden="true">→</span>
      </NextLink>

      <div className="chrome-br ui">
        {/* Until the footer (slice S11) carries the Backstage button. */}
        <BackstageToggle className="backstage-toggle ui ink-line [--ink-rest:transparent]" label={t.backstage.toggle} />
        <HanoiClock label={t.chrome.clock} />
        <LangSwitch lang={lang} short={t.chrome.otherLanguage.short} name={t.chrome.otherLanguage.name} />
      </div>
    </header>
  )
}
