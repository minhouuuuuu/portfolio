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
 * themselves, and the legacy routes still served from app/(legacy) whose
 * pages are dynamic. Static legacy pages (/donut, /performancetest) and files
 * in public/ need no entry: Next serves them before afterFiles rewrites run.
 * Each slice that replaces a legacy route removes it from here.
 */
export const LEGACY_DYNAMIC = ['projects'] as const

const reserved = [...locales, ...LEGACY_DYNAMIC].join('|')

/**
 * The bare URL is English. Rewrites rather than redirects, so the address
 * stays bare. `afterFiles` runs after public files and static routes, so
 * /CV_NGUYEN_EN.pdf, /sitemap.xml or /opengraph-image are never rewritten,
 * and before dynamic routes, so /work reaches [lang] as /en/work rather than
 * matching [lang] = "work" (spike of D-016).
 */
export const rewrites: Rewrite[] = [
  { source: '/', destination: `/${defaultLocale}` },
  { source: `/:path((?!(?:${reserved})(?:/|$)).+)`, destination: `/${defaultLocale}/:path` },
]

/** A page exists at one address only: /en/… goes to the bare URL. */
export const redirects: Redirect[] = [
  { source: `/${defaultLocale}`, destination: '/', permanent: true },
  { source: `/${defaultLocale}/:path*`, destination: '/:path*', permanent: true },
]
