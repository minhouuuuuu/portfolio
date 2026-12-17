import { describe, expect, it } from 'vitest'
import { projects } from '@/content/projects'
import { person } from '@/content/site'
import { buildRobots, buildSitemap, DISALLOWED, homeImage, isPublished, personJsonLd, sitePages, socialMeta } from './seo'

describe('sitemap', () => {
  const entries = buildSitemap()

  it('lists the home in both languages, with hreflang alternates', () => {
    const home = entries.filter((e) => e.url === 'https://nguyen-minh.dev' || e.url === 'https://nguyen-minh.dev/fr')
    expect(home).toHaveLength(2)
    for (const e of home)
      expect(e.alternates?.languages).toEqual({
        en: 'https://nguyen-minh.dev',
        fr: 'https://nguyen-minh.dev/fr',
        'x-default': 'https://nguyen-minh.dev',
      })
  })

  it('only has real URLs on the apex', () => {
    for (const { url } of entries) {
      expect(url).toMatch(/^https:\/\/nguyen-minh\.dev(\/|$)/)
      expect(url).not.toContain('#')
      expect(url).not.toMatch(/\/en(\/|$)/)
      expect(url.endsWith('/')).toBe(false)
    }
    const urls = entries.map((e) => e.url)
    expect(new Set(urls).size).toBe(urls.length)
  })

  it('leaves the tools out', () => {
    for (const { url } of entries) for (const path of DISALLOWED) expect(new URL(url).pathname.startsWith(path)).toBe(false)
  })

  it('dates pages by their content, not by the build', () => {
    for (const e of entries) {
      expect(e.lastModified).toBeInstanceOf(Date)
      expect(Number.isNaN((e.lastModified as Date).getTime())).toBe(false)
    }
    expect(buildSitemap()).toEqual(entries)
  })

  it('only lists legacy case studies that have a project', () => {
    const slugs = new Set(projects.map((p) => p.slug))
    for (const page of sitePages().filter((p) => p.path.startsWith('/projects/')))
      expect(slugs.has(page.path.split('/')[2])).toBe(true)
  })
})

describe('robots', () => {
  it('allows the site, keeps the tools out, and points to the apex sitemap', () => {
    const robots = buildRobots()
    expect(robots.rules).toEqual({ userAgent: '*', allow: '/', disallow: ['/styleguide', '/lab/hero'] })
    expect(robots.sitemap).toBe('https://nguyen-minh.dev/sitemap.xml')
  })
})

describe('isPublished', () => {
  it('knows which pages exist, anchors aside', () => {
    expect(isPublished('/')).toBe(true)
    expect(isPublished('/#about')).toBe(true)
    expect(isPublished('/projects/askar')).toBe(true)
    expect(isPublished('/styleguide')).toBe(false)
  })
})

describe('socialMeta', () => {
  const base = { title: 'T', description: 'D', locale: 'fr_FR' }

  it('is whole without an image, as the layout sets it', () => {
    expect(socialMeta({ lang: 'fr', ...base })).toEqual({
      openGraph: { type: 'website', locale: 'fr_FR', siteName: 'Nguyễn Minh', title: 'T', description: 'D' },
      twitter: { card: 'summary_large_image', title: 'T', description: 'D' },
    })
  })

  it('gives a page its canonical URL and puts the same image on both cards', () => {
    const image = homeImage('fr', 'alt')
    const { openGraph, twitter } = socialMeta({ lang: 'fr', ...base, path: '/', image })
    expect(openGraph).toMatchObject({ url: '/fr', images: [image] })
    expect(twitter).toMatchObject({ images: [image] })
    expect(image).toEqual({ url: '/og/home-fr.jpg', width: 1200, height: 630, alt: 'alt' })
  })
})

describe('personJsonLd', () => {
  it('names the person with and without diacritics, in each language', () => {
    const en = personJsonLd('en')
    expect(en).toMatchObject({ '@type': 'Person', name: 'Nguyễn Minh', alternateName: ['Nguyen Minh', 'Minh Nguyen'], jobTitle: 'Creative Developer', url: 'https://nguyen-minh.dev' })
    expect(personJsonLd('fr')).toMatchObject({ url: 'https://nguyen-minh.dev/fr', address: { addressLocality: 'Hanoï', addressCountry: 'VN' } })
  })

  it('links the profiles the site links, and nothing else', () => {
    expect(personJsonLd('en').sameAs).toEqual(Object.values(person.links))
  })
})
