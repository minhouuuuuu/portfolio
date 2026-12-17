import type { Lang } from './config'
import { en, type Dictionary } from './en'
import { fr } from './fr'

export { alternates, defaultLocale, hasLocale, localePath, locales, SITE_URL, stripLocale, type Lang } from './config'
export type { Dictionary } from './en'

// Server-side dictionaries. Both are small and static, so they are imported
// directly; only the strings a client island needs are passed to it as props.
const dictionaries: Record<Lang, Dictionary> = { en, fr }

export function getDictionary(lang: Lang): Dictionary {
  return dictionaries[lang]
}
