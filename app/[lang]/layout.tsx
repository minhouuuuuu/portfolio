import type { Metadata, Viewport } from 'next'
import type { CSSProperties } from 'react'
import { notFound } from 'next/navigation'
import { Be_Vietnam_Pro, JetBrains_Mono } from 'next/font/google'
import localFont from 'next/font/local'
import { Analytics } from '@vercel/analytics/next'
import { ScrollProvider } from '@/components/scroll/ScrollProvider'
import { cssMotionVars } from '@/lib/motion'
import { color } from '@/lib/design/tokens'
import { getDictionary, hasLocale, locales, SITE_URL } from '@/lib/i18n'
import { socialMeta } from '@/lib/seo'
import { backstageScript } from '@/lib/backstage'
import { pullScript } from '@/lib/pull/boot'
import './tokens.css'
import './hero.css'
import './pull.css'
import './chrome.css'
import './home.css'
import './work.css'
import './lab.css'

// Root layout of the RELIEF site (D-021), one per language (D-016): every page
// lives under [lang], built statically for each language in lib/i18n, and
// lib/routing.ts serves English from the bare URL. Only the display face is
// preloaded: one file, budget 3 (D-018). It is a static instance of Fraunces
// (D-023, fonts/README.md): a canvas draws variable fonts at their default
// instance, so the DOM and the relief must share a face with no axes left to
// draw the same glyphs.
const fraunces = localFont({
  src: './fonts/fraunces-relief.woff2',
  weight: '500',
  style: 'normal',
  variable: '--font-fraunces',
  display: 'swap',
  preload: true,
  adjustFontFallback: 'Times New Roman',
})

// The typeset hero's face (lib/relief/hero.ts). If that setup becomes the
// hero, swap the two `preload` values: the LCP text is in this face then.
const newsreader = localFont({
  src: './fonts/newsreader-relief.woff2',
  weight: '500',
  style: 'normal',
  variable: '--font-newsreader',
  display: 'swap',
  preload: false,
  adjustFontFallback: 'Times New Roman',
})

const beVietnam = Be_Vietnam_Pro({
  subsets: ['latin', 'vietnamese'],
  weight: ['400', '500'],
  variable: '--font-bevietnam',
  display: 'swap',
  preload: false,
})

const jetbrains = JetBrains_Mono({
  subsets: ['latin', 'vietnamese'],
  variable: '--font-jetbrains',
  display: 'swap',
  preload: false,
})

export const dynamicParams = false

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }))
}

export async function generateMetadata({ params }: LayoutProps<'/[lang]'>): Promise<Metadata> {
  const { lang } = await params
  if (!hasLocale(lang)) return {}
  const { meta } = getDictionary(lang)
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: meta.title, template: '%s | Nguyễn Minh' },
    description: meta.description,
    authors: [{ name: 'Nguyễn Minh', url: SITE_URL }],
    creator: 'Nguyễn Minh',
    ...socialMeta({ lang, title: meta.title, description: meta.ogDescription, locale: meta.ogLocale }),
    formatDetection: { email: false, address: false, telephone: false },
  }
}

export const viewport: Viewport = {
  themeColor: color.paper,
}

// Motion tokens exposed to CSS, so stylesheets never hold their own values.
const motionVars = cssMotionVars() as CSSProperties

export default async function RootLayout({ children, params }: LayoutProps<'/[lang]'>) {
  const { lang } = await params
  if (!hasLocale(lang)) notFound()
  return (
    <html
      lang={lang}
      className={`${fraunces.variable} ${newsreader.variable} ${beVietnam.variable} ${jetbrains.variable}`}
      style={motionVars}
      // The script below adds a class, and maybe data-theme, before hydration.
      suppressHydrationWarning
    >
      <head>
        {/* Before the first paint: marks the page as scripted, so the CSS can
            offer the no-JS fallbacks (the visible nav instead of the menu),
            puts Backstage back if it was on (lib/backstage.ts), and lays the
            press's sheet over a first visit to the home (lib/pull). */}
        <script dangerouslySetInnerHTML={{ __html: `document.documentElement.classList.add('js');${backstageScript};${pullScript}` }} />
      </head>
      <body>
        <ScrollProvider>{children}</ScrollProvider>
        {/* Its script is served by Vercel only: elsewhere it would 404 and log
            a console error (Lighthouse Best Practices in CI). */}
        {process.env.VERCEL ? <Analytics /> : null}
      </body>
    </html>
  )
}
