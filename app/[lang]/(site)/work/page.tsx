import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Eyebrow } from '@/components/primitives/Eyebrow'
import { WorkIndex } from '@/components/work/WorkIndex'
import { alternates, getDictionary, hasLocale, locales } from '@/lib/i18n'
import { socialMeta } from '@/lib/seo'

// The Index (BRIEF §/work, SITEMAP §4): every project, by year, with its
// filters. Reached from "See all work →" in the chrome, so any project is two
// clicks from the home.

export const dynamicParams = false

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }))
}

export async function generateMetadata({ params }: PageProps<'/[lang]/work'>): Promise<Metadata> {
  const { lang } = await params
  if (!hasLocale(lang)) return {}
  const { meta, work } = getDictionary(lang)
  return {
    title: work.index.title,
    description: work.index.description,
    alternates: alternates(lang, '/work'),
    ...socialMeta({ lang, title: `${work.index.title} | Nguyễn Minh`, description: work.index.description, locale: meta.ogLocale, path: '/work' }),
  }
}

export default async function WorkPage({ params }: PageProps<'/[lang]/work'>) {
  const { lang } = await params
  if (!hasLocale(lang)) notFound()
  const t = getDictionary(lang)
  const ti = t.work.index
  return (
    <div className="pt-28 pb-section">
      <header className="grid-page mb-16 gap-y-4">
        <Eyebrow className="col-span-full">{ti.eyebrow}</Eyebrow>
        <h1 className="serif col-span-full m-0 text-hero">{ti.title}</h1>
        <p className="serif col-span-full m-0 max-w-[30ch] text-h3">{ti.intro}</p>
      </header>
      <WorkIndex lang={lang} t={t} />
    </div>
  )
}
