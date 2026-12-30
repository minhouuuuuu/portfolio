import { Eyebrow } from '@/components/primitives/Eyebrow'
import { Sorts } from '@/components/primitives/Sorts'
import type { Dictionary } from '@/lib/i18n'

// 03, How I deliver (D-067): four habits, each with its proof, ruled like the
// Colophon's figures. The last one leads to the Errata. Server HTML only.

export function Delivery({ t }: { t: Dictionary['delivery'] }) {
  return (
    <section id="delivery" aria-labelledby="delivery-title" className="py-section">
      <header className="grid-page mb-16 gap-y-4">
        <Eyebrow index="03" className="col-span-full">
          {t.eyebrow}
        </Eyebrow>
        <h2 id="delivery-title" className="serif col-span-full m-0 text-h2">
          {t.title}
        </h2>
      </header>
      <ol className="grid-page m-0 list-none gap-y-12">
        {t.items.map((item, i) => (
          <li key={item.title} className="col-span-full grid content-start gap-3 border-t border-rule pt-4 md:col-span-6">
            <h3 className="serif m-0 text-h3">{item.title}</h3>
            <p className="m-0 max-w-[52ch]">{item.proof}</p>
            {i === t.items.length - 1 ? (
              <p className="ui m-0">
                <a href="#errata" className="ink-line [--ink-rest:transparent]" data-magnet="">
                  <span data-magnet-label="">
                    <Sorts>{t.errata}</Sorts> <span aria-hidden="true">→</span>
                  </span>
                </a>
              </p>
            ) : null}
          </li>
        ))}
      </ol>
    </section>
  )
}
