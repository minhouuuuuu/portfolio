// URL routing of the site (D-016, D-017), kept out of next.config so Vitest
// can check it. Every page lives under app/[lang]; English is served from the
// bare URL and French from /fr.

import { defaultLocale, locales } from './i18n/config'

export interface Redirect {
  source: string
  destination: string
  permanent: true
}

export interface Rewrite {
  source: string
  destination: string
}

/**
 * First segments that the bare URL must not hand to [lang]: the languages
 * themselves. Files in public/ need no entry: Next serves them before
 * afterFiles rewrites run.
 */
const reserved = locales.join('|')

/**
 * The bare URL is English. Rewrites rather than redirects, so the address
 * stays bare. `afterFiles` runs after public files and static routes, so
 * /og/home-en.jpg, /sitemap.xml or /opengraph-image are never rewritten,
 * and before dynamic routes, so /work reaches [lang] as /en/work rather than
 * matching [lang] = "work" (spike of D-016).
 */
export const rewrites: Rewrite[] = [
  { source: `/:path((?!(?:${reserved})(?:/|$)).+)`, destination: `/${defaultLocale}/:path` },
]

/**
 * The home on its own, in `beforeFiles`: on Vercel, an `afterFiles` rewrite
 * of `/` answers a client navigation with the page's HTML instead of its
 * data (the builder turns `/index.rsc` back into `/` just before those
 * rewrites), and the router then reloads the whole page: no transition, no
 * flight back to the card (D-063). `next start` does not show it.
 */
export const homeRewrites: Rewrite[] = [{ source: '/', destination: `/${defaultLocale}` }]

/**
 * A page exists at one address only: /en/… goes to the bare URL. The old
 * site's case studies moved from /projects to /work (slice S4), and its two
 * WebGPU pages into the Press Room (slice S6a); each has a page there.
 */
export const redirects: Redirect[] = [
  // The CVs are gone (D-067); links already sent lead to the About section.
  { source: '/CV_NGUYEN_EN.pdf', destination: '/#about', permanent: true },
  { source: '/CV_NGUYEN.pdf', destination: '/fr#about', permanent: true },
  { source: '/projects/:slug', destination: '/work/:slug', permanent: true },
  { source: '/donut', destination: '/lab/donut', permanent: true },
  { source: '/performancetest', destination: '/lab/flow-globe', permanent: true },
  { source: `/${defaultLocale}`, destination: '/', permanent: true },
  { source: `/${defaultLocale}/:path*`, destination: '/:path*', permanent: true },
]
