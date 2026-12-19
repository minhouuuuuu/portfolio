import { experiments } from './lab'
import { projects, type Localized, type ProjectType } from './projects'

// The rows of the Index at /work (SITEMAP §4): every project, and the Press
// Room's experiments under Lab, which open on their own page.

export type EntryType = ProjectType | 'lab'

export interface IndexEntry {
  slug: string
  title: string
  year: number
  types: readonly EntryType[]
  /** The page, without the locale, or the site of a project shown as a row only. */
  href: string
  external: boolean
  role: Localized
  /** The picture that trails the pointer and fills the Grid. */
  picture?: string
  /** Place in the Proofs on the home. */
  proof?: number
}

/** All the experiments were made in 2026. */
const EXPERIMENTS_YEAR = 2026

export const indexEntries: readonly IndexEntry[] = [
  ...projects.map((p) => ({
    slug: p.slug,
    title: p.title,
    year: p.year,
    types: p.types,
    href: p.template === 'row' ? p.url! : `/work/${p.slug}`,
    external: p.template === 'row',
    role: p.role,
    picture: p.media[0]?.src,
    proof: p.proof,
  })),
  ...experiments.map((e) => ({
    slug: e.slug,
    title: e.title,
    year: EXPERIMENTS_YEAR,
    types: ['lab'] as const,
    href: `/lab/${e.slug}`,
    external: false,
    role: { en: `Experiment · ${e.stack.join(', ')}`, fr: `Expérience · ${e.stack.join(', ')}` },
    picture: `/lab/${e.slug}.jpg`,
  })),
]

/** The filters of the Index, in the order of the pills (SITEMAP §4). */
export const indexFilters = ['all', 'client', 'personal', 'engineering', 'lab', 'archive'] as const
export type IndexFilter = (typeof indexFilters)[number]

/** How many rows each filter shows. All counts each row once. */
export function filterCounts(list: readonly IndexEntry[] = indexEntries): Record<IndexFilter, number> {
  const counts = Object.fromEntries(indexFilters.map((f) => [f, 0])) as Record<IndexFilter, number>
  counts.all = list.length
  for (const e of list) for (const type of e.types) counts[type]++
  return counts
}

/**
 * The Index's groups: the newest year first. Within a year the Proofs come in
 * their order, then the other projects, then the experiments.
 */
export function byYear(list: readonly IndexEntry[] = indexEntries): { year: number; entries: IndexEntry[] }[] {
  const rank = (e: IndexEntry) => e.proof ?? Number.POSITIVE_INFINITY
  const years = [...new Set(list.map((e) => e.year))].sort((a, b) => b - a)
  return years.map((year) => ({
    year,
    entries: list
      .map((e, i) => ({ e, i }))
      .filter(({ e }) => e.year === year)
      .sort((a, b) => rank(a.e) - rank(b.e) || a.i - b.i)
      .map(({ e }) => e),
  }))
}
