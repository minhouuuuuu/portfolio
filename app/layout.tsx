import type { Metadata } from 'next'
import './globals.css'
import { Analytics } from '@vercel/analytics/next'
import { monument, neueMachina } from './fonts'
import { ThemeProvider } from '@/components/providers/ThemeProvider'
import { LocaleProvider } from '@/components/providers/LocaleProvider'
import { LenisProvider } from '@/components/providers/LenisProvider'
import { LoaderProvider } from '@/components/providers/LoaderContext'
import { CustomCursor } from '@/components/layout/CustomCursor'

// The site is served on the apex domain; the `www.` host resolves too, so
// canonicals must name the apex or every page declares a canonical on an
// origin that merely mirrors it.
const BASE_URL = 'https://nguyen-minh.dev'

export const metadata: Metadata = {
  metadataBase: new URL(BASE_URL),

  title: {
    default: 'Nguyen Minh — Product Engineer',
    template: '%s | Nguyen Minh',
  },

  description:
    'Nguyen Minh, product engineer in Strasbourg. React, Next.js and TypeScript, from client scoping to data imports and production monitoring.',

  keywords: [
    'Product Engineer',
    'Fullstack Developer',
    'Frontend Developer',
    'Web Developer',
    'React Developer',
    'Next.js Developer',
    'TypeScript',
    'System Design',
    'Three.js',
    'GSAP',
    'WebGL',
    'Strasbourg',
    'France',
    'Nguyen Minh',
  ],

  authors: [{ name: 'Nguyen Minh', url: BASE_URL }],
  creator: 'Nguyen Minh',
  publisher: 'Nguyen Minh',

  alternates: {
    canonical: BASE_URL,
  },

  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: BASE_URL,
    siteName: 'Nguyen Minh — Product Engineer',
    title: 'Nguyen Minh — Product Engineer',
    description:
      'Full-stack product engineer working in React, Next.js and TypeScript. Case studies on scoping, data pipelines and production monitoring.',
  },

  twitter: {
    card: 'summary_large_image',
    title: 'Nguyen Minh — Product Engineer',
    description:
      'Full-stack product engineer. Case studies that show the decisions behind each project.',
    creator: '@nguyen__minh',
  },

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },

  category: 'technology',

  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
}

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${monument.variable} ${neueMachina.variable}`}
    >
      {/* The body is server-rendered with a black background (var(--bg)), which
          covers the SSR→hydration gap on its own — no FOUC overlay needed. The
          first-visit PageLoader (z-9997) then covers the page; returning
          visitors see content immediately. */}
      <body className="noise">
        <ThemeProvider>
          <LocaleProvider>
            <LoaderProvider>
              <LenisProvider>
                <CustomCursor />
                {children}
              </LenisProvider>
            </LoaderProvider>
          </LocaleProvider>
        </ThemeProvider>
        <Analytics />
      </body>
    </html>
  )
}
