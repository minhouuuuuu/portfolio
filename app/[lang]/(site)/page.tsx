import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Errata } from '@/components/home/Errata'
import { Contact } from '@/components/home/Contact'
import { Colophon } from '@/components/home/Colophon'
import { Delivery } from '@/components/home/Delivery'
import { Foreword } from '@/components/home/Foreword'
import { PressRoom } from '@/components/home/PressRoom'
import { Proofs } from '@/components/home/Proofs'
import { Route } from '@/components/home/Route'
import { HeroShell } from '@/components/relief/HeroShell'
import { PullIntro } from '@/components/relief/PullIntro'
import { JsonLd } from '@/components/site/JsonLd'
import { alternates, getDictionary, hasLocale } from '@/lib/i18n'
import { engineSettings, hero } from '@/lib/relief/hero'
import { homeImage, personJsonLd, socialMeta } from '@/lib/seo'

// The home. Each slice adds its section below the hero (SITEMAP §3).

const settings = engineSettings(hero)

export async function generateMetadata({ params }: PageProps<'/[lang]'>): Promise<Metadata> {
  const { lang } = await params
  if (!hasLocale(lang)) return {}
  const { meta } = getDictionary(lang)
  return {
    alternates: alternates(lang, '/'),
    ...socialMeta({ lang, title: meta.title, description: meta.ogDescription, locale: meta.ogLocale, path: '/', image: homeImage(lang, meta.ogImageAlt) }),
  }
}

export default async function Home({ params }: PageProps<'/[lang]'>) {
  const { lang } = await params
  if (!hasLocale(lang)) notFound()
  const t = getDictionary(lang)
  return (
    <>
      <JsonLd data={personJsonLd(lang)} />
      <HeroShell lang={lang} variant={hero.variant} display={hero.display} settings={settings} />
      <PullIntro lang={lang} />
      <Foreword t={t.foreword} />
      <Delivery t={t.delivery} />
      <Proofs lang={lang} t={t.proofs} motionLabels={{ open: t.proofs.open }} />
      <PressRoom lang={lang} t={t.lab} />
      <Errata lang={lang} t={t.errata} />
      <Route lang={lang} t={t.route} />
      <Colophon lang={lang} t={t.colophon} />
      <Contact t={t.contact} externalHint={t.chrome.externalHint} />
    </>
  )
}
