import type { Metadata, Viewport } from 'next'
import type { CSSProperties } from 'react'
import { Be_Vietnam_Pro, JetBrains_Mono } from 'next/font/google'
import localFont from 'next/font/local'
import { duration, easeCss } from '@/lib/motion'
import './relief.css'

// Root layout of the RELIEF redesign (D-021). Only the display face is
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
  variable: '--font-ui',
  display: 'swap',
  preload: false,
})

const jetbrains = JetBrains_Mono({
  subsets: ['latin', 'vietnamese'],
  variable: '--font-mono',
  display: 'swap',
  preload: false,
})

export const metadata: Metadata = {
  metadataBase: new URL('https://nguyen-minh.dev'),
  title: { default: 'Lab | Nguyễn Minh', template: '%s | Nguyễn Minh' },
  robots: { index: false, follow: false },
}

export const viewport: Viewport = {
  themeColor: '#eae8e3',
}

// Motion tokens exposed to CSS, so stylesheets never hold their own values.
const motionVars = {
  '--ease-reveal': easeCss.reveal,
  '--ease-page': easeCss.page,
  '--dur-micro': `${duration.micro}s`,
  '--dur-ui': `${duration.ui}s`,
  '--dur-reveal': `${duration.reveal}s`,
} as CSSProperties

export default function ReliefLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${fraunces.variable} ${newsreader.variable} ${beVietnam.variable} ${jetbrains.variable}`}
      style={motionVars}
    >
      <body>{children}</body>
    </html>
  )
}
