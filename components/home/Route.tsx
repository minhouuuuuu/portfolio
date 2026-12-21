import type { CSSProperties } from 'react'
import { Eyebrow } from '@/components/primitives/Eyebrow'
import { cities, milestones, routeKm, type Milestone } from '@/content/route'
import { drawRoute } from '@/lib/geo/route'
import { utcOffset } from '@/lib/geo/time'
import type { Dictionary, Lang } from '@/lib/i18n'
import { RouteClocks } from './RouteClocks'
import { RouteMotion } from './RouteMotion'

// 06, the Route (BRIEF §06): Strasbourg to Hanoi. One great-circle line on a
// bare projection (lib/geo/route.ts, a handful of SVG elements), the distance
// from lib/geo/distance.ts, the two cities' clocks and the milestones of the
// CV (content/route.ts). The server HTML is the finished state: the whole
// line, the full distance, every milestone in a column. On wide screens
// RouteMotion then pins the section and plays it on the scroll.

const drawing = drawRoute(cities.strasbourg, cities.hanoi)
const first = drawing.points[0]
const last = drawing.points[drawing.points.length - 1]
const at = ([x, y]: readonly [number, number]) =>
  ({ left: `${(x / drawing.width) * 100}%`, top: `${(y / drawing.height) * 100}%` }) as CSSProperties

const locale = (lang: Lang) => (lang === 'fr' ? 'fr-FR' : 'en-GB')

function when(m: Milestone, lang: Lang) {
  const date = new Date(Date.UTC(m.year, (m.month ?? 1) - 1, 1))
  const options: Intl.DateTimeFormatOptions = m.month ? { month: 'short', year: 'numeric', timeZone: 'UTC' } : { year: 'numeric', timeZone: 'UTC' }
  return { label: new Intl.DateTimeFormat(locale(lang), options).format(date), iso: m.month ? `${m.year}-${String(m.month).padStart(2, '0')}` : String(m.year) }
}

export function Route({ lang, t }: { lang: Lang; t: Dictionary['route'] }) {
  const km = new Intl.NumberFormat(locale(lang)).format(routeKm)
  // The page is prerendered: these offsets are the build's, and the clocks
  // correct them in the browser (Strasbourg moves to UTC+2 in summer).
  const now = new Date()
  const zones = (['strasbourg', 'hanoi'] as const).map((id) => ({
    id,
    city: t.places[id],
    timeZone: cities[id].timeZone,
    offset: utcOffset(cities[id].timeZone, now),
  }))
  const dated = milestones.map((m) => ({ m, date: when(m, lang) }))

  return (
    <section id="route" aria-labelledby="route-title" className="route" data-km={routeKm} data-zone="hanoi">
      <div className="route-frame">
        <div className="route-head grid-page gap-y-10">
          <header className="col-span-full grid content-start gap-4 md:col-span-5">
            <Eyebrow index="06">{t.eyebrow}</Eyebrow>
            <h2 id="route-title" className="serif m-0 text-h2">
              {t.title}
            </h2>
            <p className="m-0 max-w-[40ch]">{t.intro}</p>
          </header>
          <figure className="route-map col-span-full m-0 grid content-start gap-6 md:col-span-7">
            <div className="route-drawing" style={{ '--route-aspect': drawing.width / drawing.height } as CSSProperties}>
              <svg viewBox={`0 0 ${drawing.width} ${drawing.height}`} aria-hidden="true" focusable="false">
                <path className="route-graticule" d={drawing.graticule} />
                <path className="route-ghost" d={drawing.d} />
                <path className="route-line" d={drawing.d} pathLength={1} data-route-line="" />
                <circle className="route-city" cx={first[0]} cy={first[1]} r={6} />
                <circle className="route-city" cx={last[0]} cy={last[1]} r={6} />
                <circle className="route-head" cx={last[0]} cy={last[1]} r={9} data-route-head="" />
              </svg>
              <span className="route-label route-label-from ui" style={at(first)}>
                {t.places.strasbourg}
              </span>
              <span className="route-label route-label-to ui" style={at(last)}>
                {t.places.hanoi}
              </span>
            </div>
            <figcaption className="grid gap-6 sm:grid-cols-[auto_1fr] sm:items-end">
              <p className="m-0 grid gap-1">
                <span className="route-km" aria-hidden="true">
                  <span data-route-km="">{km}</span>
                </span>
                <span className="ui text-ink-muted" aria-hidden="true">
                  {t.distance}
                </span>
                <span className="sr-only">
                  {km} {t.distance}
                </span>
              </p>
              <RouteClocks label={t.clocks} timeIn={t.timeIn} zones={zones} />
              <p className="text-small col-span-full m-0 max-w-[52ch] text-ink-muted">{t.distanceNote}</p>
            </figcaption>
          </figure>
        </div>

        <ol className="route-track m-0 list-none" data-route-track="">
          {dated.map(({ m, date }) => (
            <li key={m.id} className="route-stop" data-zone={m.zone}>
              <p className="m-0 flex flex-wrap gap-x-3">
                <time className="mono" dateTime={date.iso}>
                  {date.label}
                </time>
                <span className="ui text-ink-muted">{t.places[m.place]}</span>
              </p>
              <h3 className="serif m-0 text-h3">{t.milestones[m.id].title}</h3>
              <p className="text-small m-0">{t.milestones[m.id].body}</p>
            </li>
          ))}
        </ol>

        <div className="route-scrub grid-page">
          <div className="col-span-full grid gap-2">
            <label htmlFor="route-scrub" className="sr-only">
              {t.scrub}
            </label>
            <input id="route-scrub" type="range" min={0} max={1000} step={1} defaultValue={0} data-route-scrub="" />
            <ol className="route-ticks m-0 list-none" aria-hidden="true">
              {dated.map(({ m, date }) => (
                <li key={m.id} className="mono">
                  {date.label}
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
      <RouteMotion lang={lang} stops={dated.map(({ m, date }) => `${date.label}, ${t.milestones[m.id].title}, ${t.places[m.place]}`)} />
    </section>
  )
}
