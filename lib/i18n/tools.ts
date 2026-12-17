import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { defaultLocale } from './config'

// Pages that are tools rather than site pages (/styleguide, the hero
// prototypes): English only, never indexed, removed before the launch
// (SITEMAP §2). robots.ts disallows them too.

export const toolRobots: Metadata['robots'] = { index: false, follow: false }

/** The tool exists in English only: /fr/styleguide is a 404. */
export async function englishOnly(params: Promise<{ lang: string }>): Promise<void> {
  const { lang } = await params
  if (lang !== defaultLocale) notFound()
}
