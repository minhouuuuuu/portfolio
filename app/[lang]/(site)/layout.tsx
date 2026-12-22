import { notFound } from 'next/navigation'
import { Footer } from '@/components/site/Footer'
import { BackstageKey } from '@/components/site/Backstage'
import { InkCursor } from '@/components/site/InkCursor'
import { SiteChrome } from '@/components/site/SiteChrome'
import { SiteMotion } from '@/components/site/SiteMotion'
import { getDictionary, hasLocale } from '@/lib/i18n'

// The pages of the site, inside the fixed chrome. The layout stays mounted
// across navigations, so the chrome, the menu and the cursor never reload.
// The styleguide sits outside this group, without chrome. The chrome's
// styles (chrome.css) load from the root layout, in the same file as the
// tokens: a stylesheet of their own would add a request before first paint.

export default async function SiteLayout({ children, params }: LayoutProps<'/[lang]'>) {
  const { lang } = await params
  if (!hasLocale(lang)) notFound()
  const t = getDictionary(lang)
  return (
    <>
      <a className="skip-link ui" href="#main">
        {t.chrome.skip}
      </a>
      <SiteChrome lang={lang} />
      <main id="main" tabIndex={-1}>
        {children}
      </main>
      <Footer lang={lang} />
      <InkCursor />
      <SiteMotion />
      <BackstageKey labels={t.backstage} />
    </>
  )
}
