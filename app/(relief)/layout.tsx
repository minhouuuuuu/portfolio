import type { Metadata, Viewport } from 'next'
import type { CSSProperties } from 'react'
import { Be_Vietnam_Pro, JetBrains_Mono } from 'next/font/google'
import localFont from 'next/font/local'
import { cssMotionVars } from '@/lib/motion'
import { color } from '@/lib/design/tokens'
import './tokens.css'
import './hero.css'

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

export const metadata: Metadata = {
  metadataBase: new URL('https://nguyen-minh.dev'),
  title: { default: 'Lab | Nguyễn Minh', template: '%s | Nguyễn Minh' },
  robots: { index: false, follow: false },
}

export const viewport: Viewport = {
  themeColor: color.paper,
}

// Motion tokens exposed to CSS, so stylesheets never hold their own values.
const motionVars = cssMotionVars() as CSSProperties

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
