import type { Lang } from '@/lib/i18n/config'
import type { Figure } from './projects'

// Facts about Minh shared by several sections: contact, links, CVs, stats.
// Every number carries its source (D-007).

export const person = {
  name: 'Nguyễn Minh',
  /** The site's title; the CV keeps "Full-Stack Engineer" (D-005). */
  jobTitle: 'Creative Developer',
  /** For searches without diacritics or in Western order (D-004). */
  alternateNames: ['Nguyen Minh', 'Minh Nguyen'],
  email: 'minhstrasbourg@gmail.com',
  city: { en: 'Hanoi', fr: 'Hanoï' },
  country: 'VN',
  timeZone: 'Asia/Ho_Chi_Minh',
  links: {
    github: 'https://github.com/minhouuuuuu',
    linkedin: 'https://www.linkedin.com/in/nguyen-minh-dev',
    instagram: 'https://www.instagram.com/nguyen__minh/',
  },
} as const

/** The CVs keep their addresses (D-006). */
export const cv: Record<Lang, string> = {
  en: '/CV_NGUYEN_EN.pdf',
  fr: '/CV_NGUYEN.pdf',
}

/** The three stats of the Colophon (D-007), at their value from the SSR on. */
export const stats: Figure[] = [
  {
    value: 4,
    label: { en: 'Years in production', fr: 'Ans en production' },
    source: { doc: 'cv-2026-12', at: 'summary: 4 years of production experience in France' },
  },
  {
    value: 60,
    prefix: '~',
    label: { en: 'Client projects', fr: 'Projets clients' },
    source: { doc: 'cv-2026-12', at: 'Izhak Interact: shared codebase behind ~60 client projects' },
  },
  {
    value: 9,
    label: { en: 'Sites built from scratch', fr: 'Sites menés de A à Z' },
    source: { doc: 'decision', at: 'D-007' },
  },
]

/**
 * What the Colophon shows before the visitor's own figures arrive, and
 * without JavaScript (ART_DIRECTION §8): the last lab run of QA.md, row S6b
 * (Lighthouse mobile, simulated phone). 60 fps is the budget (BRIEF §9), not
 * a measurement.
 */
export const labMetrics = {
  fps: 60,
  lcpMs: 753,
  /** "JS chargé": loaded at `load` and just after, gzip. */
  jsKB: 247.6,
  source: 'docs/redesign/QA.md, Phase 4, S6b',
} as const

/** Last change to the home's content, for the sitemap (ISO date). */
export const homeUpdated = '2026-12-17'
