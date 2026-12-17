import type { MetadataRoute } from 'next'
import { homeUpdated } from '@/content/site'
import { getProject } from '@/content/projects'
import { alternates, locales, SITE_URL } from './i18n/config'

// What search engines see of the site (SITEMAP §8): the real pages in both
// languages with their hreflang alternates, on the apex, dated by their
// content. Each slice that adds a page adds it to `pages`.

export interface SitePage {
  /** The page's path without a language. */
  path: string
  /** ISO date of its last content change. */
  updated: string
  /** Pages that exist in English only (the legacy case studies). */
  englishOnly?: boolean
}

/** The legacy case studies, served by app/(legacy) until slice S4. */
const LEGACY_CASE_STUDIES = ['askar', 'brasserie-licorne', 'filedrop', 'wattwiller']

export function sitePages(): SitePage[] {
  return [
    { path: '/', updated: homeUpdated },
    ...LEGACY_CASE_STUDIES.map((slug) => ({
      path: `/projects/${slug}`,
      updated: getProject(slug)!.updated,
      englishOnly: true,
    })),
  ]
}

/**
 * Whether a page of the site exists yet (path without language, an anchor
 * allowed). Links to pages that later slices build skip Next's prefetch, so
 * the browser never fetches a 404 in the meantime.
 */
export function isPublished(path: string): boolean {
  const bare = path.split('#')[0] || '/'
  return sitePages().some((p) => p.path === bare)
}

/** Tools that are never indexed and leave before the launch (SITEMAP §2). */
export const DISALLOWED = ['/styleguide', '/lab/hero']

const absolute = (path: string) => (path === '/' ? SITE_URL : `${SITE_URL}${path}`)

export function buildSitemap(pages: SitePage[] = sitePages()): MetadataRoute.Sitemap {
  return pages.flatMap(({ path, updated, englishOnly }) => {
    const lastModified = new Date(`${updated}T00:00:00Z`)
    if (englishOnly) return [{ url: absolute(path), lastModified }]
    const { languages } = alternates('en', path)
    const absoluteLanguages = Object.fromEntries(Object.entries(languages).map(([l, p]) => [l, absolute(p)]))
    return locales.map((lang) => ({
      url: absolute(alternates(lang, path).canonical),
      lastModified,
      alternates: { languages: absoluteLanguages },
    }))
  })
}

export function buildRobots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/', disallow: DISALLOWED },
    sitemap: `${SITE_URL}/sitemap.xml`,
  }
}
