import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { HeroShell } from '@/components/relief/HeroShell'
import { alternates, hasLocale } from '@/lib/i18n'
import { engineSettings, hero } from '@/lib/relief/hero'

// The home. Slice S0 has the hero only; each later slice adds its section
// below it (SITEMAP §3).

const settings = engineSettings(hero)

export async function generateMetadata({ params }: PageProps<'/[lang]'>): Promise<Metadata> {
  const { lang } = await params
  if (!hasLocale(lang)) return {}
  return { alternates: alternates(lang, '/') }
}

export default async function Home({ params }: PageProps<'/[lang]'>) {
  const { lang } = await params
  if (!hasLocale(lang)) notFound()
  return <HeroShell lang={lang} variant={hero.variant} display={hero.display} settings={settings} />
}
