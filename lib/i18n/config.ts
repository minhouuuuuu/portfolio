// The site's languages (D-016). English is served at the root with no prefix,
// French under /fr. Adding Vietnamese later means adding 'vi' here and a
// dictionary (D-009).

export const locales = ['en', 'fr'] as const
export type Lang = (typeof locales)[number]
export const defaultLocale: Lang = 'en'

export const SITE_URL = 'https://nguyen-minh.dev'

export function hasLocale(value: string): value is Lang {
  return (locales as readonly string[]).includes(value)
}

/**
 * The public path of a page in a language. `path` is the page's path without
 * a language, starting with '/'. English has no prefix; '/en/…' redirects to
 * the bare path (lib/routing.ts), so it is never linked.
 */
export function localePath(lang: Lang, path: string): string {
  if (!path.startsWith('/')) throw new Error(`localePath: "${path}" must start with /`)
  if (lang === defaultLocale) return path
  return path === '/' ? `/${lang}` : `/${lang}${path}`
}

/**
 * The `alternates` of a page's metadata: its canonical URL in this language,
 * and the hreflang links to every language, with x-default on English.
 */
export function alternates(lang: Lang, path: string) {
  const languages: Record<string, string> = {}
  for (const l of locales) languages[l] = localePath(l, path)
  languages['x-default'] = localePath(defaultLocale, path)
  return { canonical: localePath(lang, path), languages }
}

/**
 * The page's path without its language, from a browser pathname: '/fr/work'
 * and '/work' both give '/work'. The bare URL is English (lib/routing.ts).
 */
export function stripLocale(pathname: string): string {
  const [, first, ...rest] = pathname.split('/')
  if (!hasLocale(first ?? '')) return pathname || '/'
  const path = '/' + rest.join('/')
  return path === '/' ? '/' : path.replace(/\/$/, '')
}
