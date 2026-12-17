import type { Metadata } from 'next'
import './global-not-found.css'
import NotFound from './(legacy)/not-found'

// The app has two root layouts while the redesign is built: [lang] for the new
// site and (legacy) for the routes not migrated yet. A URL that matches
// neither has no layout to borrow, so Next renders this file instead. It reuses
// the piano 404 of the live site, with the system cursor, until slice S11
// replaces it. Next adds `noindex` on its own.
//
// Keep this file free of next/font and of the legacy stylesheet: every page
// embeds it, and Next would preload their fonts everywhere (D-021).
export const metadata: Metadata = {
  metadataBase: new URL('https://nguyen-minh.dev'),
  title: 'Page introuvable | Nguyễn Minh',
}

export default function GlobalNotFound() {
  return (
    <html lang="fr">
      <body>
        <NotFound />
      </body>
    </html>
  )
}
