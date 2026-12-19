import type { Metadata } from 'next'
import './global-not-found.css'

// A URL that matches no route has no layout to borrow, so Next renders this
// file. Until slice S11 brings the "Erratum" 404, it is a plain sheet of the
// site's paper with the way back, in both languages. Next adds `noindex`.
//
// Keep this file free of next/font and of the site's stylesheets: every page
// embeds it, and Next would preload their fonts everywhere (D-021).
export const metadata: Metadata = {
  metadataBase: new URL('https://nguyen-minh.dev'),
  title: 'Page not found | Nguyễn Minh',
}

export default function GlobalNotFound() {
  return (
    <html lang="en">
      <body>
        <main>
          <p className="eyebrow">404</p>
          <h1>This page was never printed.</h1>
          <p lang="fr">Cette page n’a jamais été imprimée.</p>
          <nav aria-label="Pages">
            <a href="/">Home</a>
            <a href="/work">Work</a>
            <a href="/lab">Press Room</a>
          </nav>
        </main>
      </body>
    </html>
  )
}
