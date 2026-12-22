'use client'

import NextLink from 'next/link'
import { usePathname } from 'next/navigation'
import { useCallback, useEffect, useState } from 'react'
import { localePath, stripLocale, type Lang } from '@/lib/i18n/config'
import { Sorts } from '@/components/primitives/Sorts'

// The same page in the other language, keeping the anchor (SITEMAP §5).
// The server cannot know the browser's path behind the rewrites, so it links
// to the other home, and the real target is set after mount (Next's
// usePathname note on rewrites). Next's hash links do not fire hashchange,
// so the target is also refreshed just before it is used.

export function LangSwitch({ lang, short, name }: { lang: Lang; short: string; name: string }) {
  const other: Lang = lang === 'en' ? 'fr' : 'en'
  const pathname = usePathname()
  const [href, setHref] = useState(() => localePath(other, '/'))

  const update = useCallback(() => {
    setHref(localePath(other, stripLocale(location.pathname)) + location.hash)
  }, [other])

  useEffect(() => {
    update()
    window.addEventListener('hashchange', update)
    return () => window.removeEventListener('hashchange', update)
  }, [update, pathname])

  return (
    <NextLink
      href={href}
      hrefLang={other}
      lang={other}
      className="lang-switch ink-line [--ink-rest:transparent]"
      onPointerEnter={update}
      onFocus={update}
    >
      <Sorts>{short}</Sorts>
      <span className="sr-only"> ({name})</span>
    </NextLink>
  )
}
