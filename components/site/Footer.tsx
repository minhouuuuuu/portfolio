import NextLink from 'next/link'
import { Link } from '@/components/primitives/Link'
import { Sorts } from '@/components/primitives/Sorts'
import { cv, person } from '@/content/site'
import { getDictionary, localePath, type Lang } from '@/lib/i18n'
import { isPublished } from '@/lib/seo'
import { BackstageToggle } from './Backstage'
import { FooterAscii } from './FooterAscii'
import { FooterStage } from './FooterStage'
import { StretchName } from './StretchName'

// The site footer (SITEMAP §6, slice S11): the pages and the contact links
// set small on the right, the name across the whole width, and the
// copyright line. The name stretches as the page reaches its end
// (StretchName), over a glow of Vietnamese letters (FooterAscii), and once
// the page has loaded it is drawn in relief on the shared canvas
// (FooterStage). The Backstage button flips the colour tokens; the full mode
// is slice S12.

export function Footer({ lang }: { lang: Lang }) {
  const t = getDictionary(lang)
  const home = localePath(lang, '/')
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
  const socials = [
    { href: person.links.github, label: 'GitHub' },
    { href: person.links.linkedin, label: 'LinkedIn' },
    { href: person.links.instagram, label: 'Instagram' },
  ]
  // Built statically: the year is the one of the last deploy.
  const year = new Date().getFullYear()

  return (
    <footer className="site-footer">
      <div className="site-footer-links">
        <nav aria-label={t.footer.navLabel}>
          <ul>
            {nav.map((l) => (
              <li key={l.href}>
                <NextLink className="ui ink-line [--ink-rest:transparent]" href={l.href} prefetch={l.prefetch}>
                  <Sorts>{l.label}</Sorts>
                </NextLink>
              </li>
            ))}
          </ul>
        </nav>
        <ul>
          <li>
            <Link variant="ui" className="normal-case" href={`mailto:${person.email}`}>
              {person.email}
            </Link>
          </li>
          {(['en', 'fr'] as const).map((l) => (
            <li key={l}>
              <Link variant="ui" href={cv[l]} hrefLang={l} type="application/pdf">
                <Sorts>{`${t.contact.cv} ${l.toUpperCase()}`}</Sorts>
                <span className="sr-only"> {t.contact.pdf}</span>
              </Link>
            </li>
          ))}
        </ul>
      </div>

      <div className="site-footer-mark">
        <FooterAscii />
        <StretchName name={person.name} />
      </div>
      <FooterStage />

      <div className="site-footer-base ui">
        <p>
          © {year} <span lang="vi">{person.name}</span> · {person.city[lang]}
        </p>
        <BackstageToggle className="footer-backstage ui" label={t.footer.backstage} />
        <ul>
          {socials.map((s) => (
            <li key={s.href}>
              <Link variant="ui" href={s.href} externalHint={t.chrome.externalHint}>
                <Sorts>{s.label}</Sorts>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  )
}
