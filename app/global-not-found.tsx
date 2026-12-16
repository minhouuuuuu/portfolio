import type { Metadata } from 'next'
import './(legacy)/globals.css'
import { monument, neueMachina } from './(legacy)/fonts'
import NotFound from './(legacy)/not-found'
// globals.css hides the system cursor, so the custom one has to come along.
import { CustomCursor } from '@/components/layout/CustomCursor'

// The app has two root layouts while the redesign is built: (legacy) for the
// live site and (relief) for the prototypes. A URL that matches neither has no
// layout to borrow, so Next renders this file instead. It reuses the piano 404
// of the live site. Next adds `noindex` to it on its own.
export const metadata: Metadata = {
  metadataBase: new URL('https://nguyen-minh.dev'),
  title: 'Page introuvable | Nguyễn Minh',
}

export default function GlobalNotFound() {
  return (
    <html lang="fr" className={`${monument.variable} ${neueMachina.variable}`}>
      <body>
        <CustomCursor />
        <NotFound />
      </body>
    </html>
  )
}
