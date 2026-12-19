import type { Metadata, MetadataRoute } from 'next'
import { homeUpdated, person } from '@/content/site'
import { experiments } from '@/content/lab'
import { pages, projects, type Project } from '@/content/projects'
import { alternates, localePath, locales, SITE_URL, type Lang } from './i18n/config'

// What search engines see of the site (SITEMAP §8): the real pages in both
// languages with their hreflang alternates, on the apex, dated by their
// content. Each slice that adds a page adds it to `pages`.

export interface SitePage {
  /** The page's path without a language. */
  path: string
  /** ISO date of its last content change. */
  updated: string
  /** Pages that exist in one language only. */
  englishOnly?: boolean
}

/** The Press Room's content changed last with slice S6a. */
const labUpdated = '2026-12-19'

/** The Index changes whenever a project does. */
const workUpdated = projects.map((p) => p.updated).sort().at(-1)!

export function sitePages(): SitePage[] {
  return [
    { path: '/', updated: homeUpdated },
    { path: '/work', updated: workUpdated },
    ...pages.map((p) => ({ path: `/work/${p.slug}`, updated: p.updated })),
    { path: '/lab', updated: labUpdated },
    ...experiments.map((e) => ({ path: `/lab/${e.slug}`, updated: labUpdated })),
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

export interface SocialImage {
  /** Path from the site root. */
  url: string
  width: number
  height: number
  alt: string
}

/**
 * The Open Graph and Twitter card of a page, whole: Next merges metadata
 * shallowly, so a page that sets `openGraph` replaces the layout's.
 */
export function socialMeta(o: { lang: Lang; title: string; description: string; locale: string; path?: string; image?: SocialImage }): Pick<Metadata, 'openGraph' | 'twitter'> {
  const images = o.image ? [o.image] : undefined
  return {
    openGraph: {
      type: 'website',
      locale: o.locale,
      siteName: person.name,
      title: o.title,
      description: o.description,
      ...(o.path ? { url: alternates(o.lang, o.path).canonical } : {}),
      ...(images ? { images } : {}),
    },
    twitter: { card: 'summary_large_image', title: o.title, description: o.description, ...(images ? { images } : {}) },
  }
}

/** The home's card: the relief itself, captured by scripts/make-og.mjs. */
export function homeImage(lang: Lang, alt: string): SocialImage {
  return { url: `/og/home-${lang}.jpg`, width: 1200, height: 630, alt }
}

/** A case study's card: its title and first picture, captured by scripts/make-og.mjs. */
export function workImage(slug: string, alt: string): SocialImage {
  return { url: `/og/work-${slug}.jpg`, width: 1200, height: 630, alt }
}

/** A project, as schema.org reads it: a work by the person of the site. */
export function projectJsonLd(project: Project, lang: Lang) {
  const path = localePath(lang, `/work/${project.slug}`)
  return {
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    '@id': `${absolute(path)}#work`,
    name: project.title,
    url: absolute(path),
    description: project.summary[lang],
    inLanguage: lang,
    dateCreated: String(project.year),
    creator: { '@id': `${SITE_URL}/#person` },
    keywords: project.stack.join(', '),
    image: absolute(`/og/work-${project.slug}.jpg`),
    ...(project.url ? { sameAs: project.url } : {}),
  }
}

/** Who the site is about, as schema.org reads it (D-004, D-005). */
export function personJsonLd(lang: Lang) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    '@id': `${SITE_URL}/#person`,
    name: person.name,
    alternateName: [...person.alternateNames],
    url: absolute(localePath(lang, '/')),
    jobTitle: person.jobTitle,
    email: `mailto:${person.email}`,
    address: { '@type': 'PostalAddress', addressLocality: person.city[lang], addressCountry: person.country },
    sameAs: Object.values(person.links),
  }
}
