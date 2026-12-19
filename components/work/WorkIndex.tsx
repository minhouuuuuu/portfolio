import Image from 'next/image'
import NextLink from 'next/link'
import { byYear, filterCounts, indexFilters, type Project } from '@/content/projects'
import { localePath, type Dictionary, type Lang } from '@/lib/i18n'
import { workIndex } from '@/lib/motion'
import { IndexMotion } from './IndexMotion'
import { IndexThumb } from './IndexThumb'

// The Index (BRIEF §/work, SITEMAP §4): every project, grouped by year, with
// a pill and its count per filter.
//
// The filters work without JavaScript. Each pill links to an anchor at the
// top of the list (#client, #engineering…), and work.css hides the rows of
// other types while that anchor is the :target. Once the island has loaded
// it takes over the same links, writes the filter on the root as
// data-filter, and keeps the page where it is. The layout switch, List or
// Grid, needs the island, so its buttons only show with JavaScript.

// The title's ::after covers the row, so the whole row is one link (as in Card).
const LINK =
  'index-link ink-line [--ink-rest:transparent] group-hover:[background-size:100%_1px,100%_1px] focus-visible:outline-none after:absolute after:inset-0'

const SIZES = '(min-width: 64rem) 30vw, (min-width: 40rem) 45vw, 100vw'

function href(project: Project, lang: Lang) {
  return project.template === 'row' ? project.url! : localePath(lang, `/work/${project.slug}`)
}

export function WorkIndex({ lang, t }: { lang: Lang; t: Dictionary }) {
  const ti = t.work.index
  const counts = filterCounts()
  // A filter with nothing in it yet (Lab, until the Press Room) has no pill.
  const filters = indexFilters.filter((f) => counts[f] > 0)
  const groups = byYear()
  const thumbs = groups.flatMap((g) => g.projects).flatMap((p) => (p.media[0] ? [{ slug: p.slug, src: p.media[0].src }] : []))

  return (
    <div className="work-index grid-page gap-y-12" data-view="list">
      <div className="index-bar relative col-span-full flex flex-wrap items-center justify-between gap-x-8 gap-y-4">
        {filters.map((f) => (
          <span key={f} id={f} className="filter-target" aria-hidden="true" />
        ))}
        <nav aria-label={ti.filters}>
          <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
            {filters.map((f) => (
              <li key={f}>
                <a href={`#${f}`} data-pill={f} className="index-pill press ui inline-flex min-h-8 items-center gap-2 rounded-pill border px-3 no-underline">
                  <span>{ti.filter[f]}</span>{' '}
                  <span className="index-pill-count mono">
                    {counts[f]}
                    <span className="sr-only"> {ti.projects}</span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div role="group" aria-label={ti.view} className="index-views ui flex gap-1">
          {(['list', 'grid'] as const).map((v) => (
            <button key={v} type="button" data-view-set={v} aria-pressed={v === 'list'} className="index-view press ui min-h-8 rounded-pill px-3">
              {ti[v]}
            </button>
          ))}
        </div>
      </div>

      <p className="sr-only" aria-live="polite" data-index-status />

      {groups.map(({ year, projects }) => (
        <section
          key={year}
          aria-labelledby={`year-${year}`}
          data-types={[...new Set(projects.flatMap((p) => p.types))].join(' ')}
          className="index-year col-span-full grid gap-4 border-t border-rule pt-4 md:grid-cols-12 md:gap-x-(--gutter)"
        >
          <h2 id={`year-${year}`} className="mono m-0 text-[0.9375rem] tabular-nums text-ink-muted md:col-span-2">
            {year}
          </h2>
          <ul className="index-list m-0 list-none p-0 md:col-span-10">
            {projects.map((p) => {
              const external = p.template === 'row'
              return (
                <li
                  key={p.slug}
                  data-types={p.types.join(' ')}
                  data-thumb={p.media[0] ? p.slug : undefined}
                  className="index-row group relative has-[a:focus-visible]:outline-2 has-[a:focus-visible]:outline-offset-4 has-[a:focus-visible]:outline-ink"
                >
                  <div className="index-media" aria-hidden="true">
                    {p.media[0] ? (
                      <Image src={p.media[0].src} alt="" fill sizes={SIZES} className="object-cover" />
                    ) : (
                      <p className="serif m-0 text-h3">{p.title}</p>
                    )}
                  </div>
                  <h3 className="index-title serif m-0">
                    {external ? (
                      <a href={href(p, lang)} target="_blank" rel="noopener" className={LINK}>
                        {p.title}
                        <span className="sr-only"> {t.chrome.externalHint}</span>
                      </a>
                    ) : (
                      <NextLink href={href(p, lang)} className={LINK}>
                        {p.title}
                      </NextLink>
                    )}
                  </h3>
                  <p className="index-role ui m-0 text-ink-muted">{p.role[lang]}</p>
                  <p className="index-types ui m-0 text-ink-muted">{p.types.map((type) => ti.filter[type]).join(' · ')}</p>
                  <span className="index-arrow ui" aria-hidden="true">
                    {external ? '↗' : '→'}
                  </span>
                </li>
              )
            })}
          </ul>
        </section>
      ))}

      <IndexMotion filters={filters} shown={ti.shown} />
      <IndexThumb>
        {thumbs.map((th) => (
          <div key={th.slug} data-thumb-slug={th.slug} data-on="false" className="index-thumb-img">
            <Image src={th.src} alt="" fill sizes={`${workIndex.thumbWidth}px`} className="object-cover" />
          </div>
        ))}
      </IndexThumb>
    </div>
  )
}
