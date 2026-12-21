import type { Metadata } from 'next'
import type { CSSProperties } from 'react'
import { color } from '@/lib/design/tokens'
import { getDictionary, localePath, locales, type Lang } from '@/lib/i18n'
import { duration, easeCss, erratum } from '@/lib/motion'
import './global-not-found.css'

// The 404, "Erratum" (BRIEF §6, SITEMAP §4, slice S11). A URL that matches no
// route has no layout to borrow, so Next renders this file as a whole
// document. The headline is printed with its colour plates out of register:
// the ink, a vermilion plate and a grey one, each a little off. With a mouse,
// the pointer pulls them further apart; under reduced motion they stay put.
//
// One static page serves both languages: the server cannot tell them apart
// here, so both are in the HTML and a line of script shows the French one
// under /fr. Without JavaScript both show, English first.
//
// Keep this file free of next/font and of the site's stylesheets: every page
// embeds it, and Next would preload their fonts everywhere (D-021). No
// client component either: the script below is the page's only code.
export const metadata: Metadata = {
  metadataBase: new URL('https://nguyen-minh.dev'),
  title: 'Erratum | Nguyễn Minh',
}

// Picks the language from the path, and moves the plates with the pointer.
const script = `(function(){
var d=document.documentElement,fr=/^\\/fr(\\/|$)/.test(location.pathname);
d.lang=fr?'fr':'en';d.dataset.lang=d.lang;
if(matchMedia('(prefers-reduced-motion: reduce)').matches||!matchMedia('(hover: hover) and (pointer: fine)').matches)return;
addEventListener('pointermove',function(e){
d.style.setProperty('--reg-x',(e.clientX/innerWidth*2-1).toFixed(3));
d.style.setProperty('--reg-y',(e.clientY/innerHeight*2-1).toFixed(3));
},{passive:true});
})()`

const [[seal0, seal1], [grey0, grey1]] = erratum.rest
const vars = {
  '--paper': color.paper,
  '--ink': color.ink,
  '--ink-muted': color['ink-muted'],
  '--seal': color.seal,
  '--reg-max': `${erratum.regMax}px`,
  '--seal-x': `${seal0}px`,
  '--seal-y': `${seal1}px`,
  '--grey-x': `${grey0}px`,
  '--grey-y': `${grey1}px`,
  '--settle': `${duration.ui}s ${easeCss.reveal}`,
} as CSSProperties

function Erratum({ lang }: { lang: Lang }) {
  const t = getDictionary(lang)
  const links = [
    { href: localePath(lang, '/'), label: t.erratum.home },
    { href: localePath(lang, '/work'), label: t.nav.work },
    { href: localePath(lang, '/lab'), label: t.nav.lab },
  ]
  return (
    <section className="erratum" lang={lang}>
      <p className="eyebrow">{t.erratum.eyebrow} · 404</p>
      <h1 className="plates">
        <span className="plate plate-grey" aria-hidden="true">
          {t.erratum.title}
        </span>
        <span className="plate plate-seal" aria-hidden="true">
          {t.erratum.title}
        </span>
        <span className="plate plate-ink">{t.erratum.title}</span>
      </h1>
      <p className="body">{t.erratum.body}</p>
      <nav aria-label={t.erratum.navLabel}>
        <ul>
          {links.map((l) => (
            <li key={l.href}>
              <a href={l.href} hrefLang={lang}>
                {l.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </section>
  )
}

export default function GlobalNotFound() {
  return (
    <html lang="en" style={vars} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: script }} />
      </head>
      <body>
        <main>
          {locales.map((lang) => (
            <Erratum key={lang} lang={lang} />
          ))}
        </main>
      </body>
    </html>
  )
}
