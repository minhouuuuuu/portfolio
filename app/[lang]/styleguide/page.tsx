import { statSync } from 'node:fs'
import path from 'node:path'
import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { Button } from '@/components/primitives/Button'
import { Card } from '@/components/primitives/Card'
import { Eyebrow } from '@/components/primitives/Eyebrow'
import { Link } from '@/components/primitives/Link'
import { MediaPlane } from '@/components/primitives/MediaPlane'
import { TagList } from '@/components/primitives/Tag'
import { Seal } from '@/components/relief/Seal'
import { contrastRatio } from '@/lib/design/contrast'
import { backstage, color, contrastPairs, minRatio, space, testString, type, type ColorName } from '@/lib/design/tokens'
import { duration, ease, pressScale, spring, toMotion, type SpringPreset } from '@/lib/motion'
import { Spring } from '@/lib/relief/spring'
import { soundNames, type SoundName } from '@/lib/sound'
import { voiceLength, voices, type Layer } from '@/lib/sound/voices'
import { PillDemo } from './PillDemo'
import { SoundBoard } from './SoundBoard'
import { SpringReplay } from './SpringReplay'
import { ThemeToggle } from './ThemeToggle'
import { englishOnly, toolRobots } from '@/lib/i18n/tools'

// The design system of the redesign on one page (SITEMAP: temporary, not
// indexed). Every value shown is read from lib/design/tokens.ts,
// lib/motion.ts or the Tailwind theme, so the page cannot drift from the code.

export const metadata: Metadata = { title: 'Styleguide', robots: toolRobots }

const names = Object.keys(color) as ColorName[]

const families = { display: 'Fraunces 500', sans: 'Be Vietnam Pro', mono: 'JetBrains Mono' } as const

/** Class names written out in full, so Tailwind finds them. */
const typeClass: Record<keyof typeof type, string> = {
  hero: 'serif text-hero uppercase',
  h2: 'serif text-h2',
  h3: 'serif text-h3',
  body: 'text-body',
  small: 'text-small',
  ui: 'ui',
  tag: 'text-tag uppercase',
  mono: 'mono',
}

const grainBytes = statSync(path.join(process.cwd(), 'public/textures/paper-grain.png')).size

/** `inkFade` → `ink fade`, for labels. */
function words(name: string) {
  return name.replace(/([a-z])([A-Z])/g, '$1 $2').toLowerCase()
}

function ratio(fg: string, bg: string) {
  return contrastRatio(fg, bg)
}

/** A spring's step response from 0 to 1, sampled for a plot. */
function springCurve(preset: SpringPreset, seconds: number, steps = 96) {
  const s = new Spring(preset, 0)
  s.setTarget(1)
  const points: [number, number][] = [[0, 0]]
  let peak = 0
  for (let i = 1; i <= steps; i++) {
    s.step(seconds / steps)
    points.push([i / steps, s.value])
    peak = Math.max(peak, s.value)
  }
  return { points, peak }
}

function Plot({ points, label }: { points: [number, number][]; label: string }) {
  // y = 1 sits at 20, y = 0 at 90: room above for an overshoot.
  const d = points.map(([x, y], i) => `${i ? 'L' : 'M'}${(x * 200).toFixed(1)} ${(90 - y * 70).toFixed(2)}`).join(' ')
  return (
    <svg viewBox="0 0 200 100" className="block h-auto w-full" role="img" aria-label={label}>
      <line x1="0" x2="200" y1="20" y2="20" stroke="var(--color-rule)" strokeDasharray="2 3" />
      <line x1="0" x2="200" y1="90" y2="90" stroke="var(--color-rule)" />
      <path d={d} fill="none" stroke="var(--color-ink)" strokeWidth="1.5" />
    </svg>
  )
}

function Curve({ points, label }: { points: readonly [number, number, number, number]; label: string }) {
  const [x1, y1, x2, y2] = points
  const p = (x: number, y: number) => `${(10 + x * 180).toFixed(1)} ${(110 - y * 100).toFixed(1)}`
  return (
    <svg viewBox="0 0 200 120" className="block h-auto w-full max-w-64" role="img" aria-label={label}>
      <line x1="10" x2="190" y1="110" y2="110" stroke="var(--color-rule)" />
      <line x1="10" x2="10" y1="10" y2="110" stroke="var(--color-rule)" />
      <path d={`M${p(0, 0)} C${p(x1, y1)} ${p(x2, y2)} ${p(1, 1)}`} fill="none" stroke="var(--color-ink)" strokeWidth="1.5" />
    </svg>
  )
}

function Section({ id, index, eyebrow, title, children }: { id: string; index: string; eyebrow: string; title: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="grid scroll-mt-8 gap-8">
      <header className="grid gap-3">
        <Eyebrow index={index}>{eyebrow}</Eyebrow>
        <h2 id={`${id}-title`} className="serif m-0 text-h2">
          {title}
        </h2>
      </header>
      {children}
    </section>
  )
}

function Spec({ children }: { children: ReactNode }) {
  return <p className="mono m-0 text-ink-muted">{children}</p>
}

const toc = [
  { id: 'colour', label: 'Colour' },
  { id: 'type', label: 'Type' },
  { id: 'space', label: 'Space' },
  { id: 'matter', label: 'Matter' },
  { id: 'motion', label: 'Motion' },
  { id: 'primitives', label: 'Primitives' },
  { id: 'sound', label: 'Sound' },
]

/** Where the site plays each sound (lib/sound and its callers). */
const soundWhere: Record<SoundName, string> = {
  paper: 'The menu sheet coming in and leaving, and opening or leaving a case study.',
  brush: 'A mouse over a card: the works, the Index, the Lab.',
  press: 'Holding the plate in the hero (pointer or Space).',
  release: 'Letting go of the plate.',
  seal: 'The seal landing at the end of the first print.',
  type: 'Pressing a button or a filter, hovering a link (quieter), the hand over the Typeset relief.',
}

function describeLayer(l: Layer) {
  const env = `${l.attack * 1000} ms in, ${l.decay * 1000} ms out, gain ${l.gain}`
  if (l.kind === 'tone') return `${l.wave} ${l.hz[0]} → ${l.hz[1]} Hz (${env})`
  if (l.kind === 'noise') return `noise, ${l.filter} ${l.hz[0]} → ${l.hz[1]} Hz q ${l.q} (${env})`
  return `${l.count} grains over ${l.spread * 1000} ms, bandpass ${l.hz} Hz (${env})`
}

const soundRows = Object.fromEntries(
  soundNames.map((name) => [
    name,
    { where: soundWhere[name], recipe: voices[name].layers.map(describeLayer).join(' + ') + '.', length: voiceLength(voices[name]) },
  ]),
) as Record<SoundName, { where: string; recipe: string; length: number }>

const springRows = Object.entries(spring).map(([name, preset]) => {
  const { points, peak } = springCurve(preset, preset.response * 1.5)
  const m = toMotion(preset)
  return { name, preset, points, peak, stiffness: m.stiffness, damping: m.damping }
})

/** Presets with a damping ratio under 1, and how far the bounciest goes past its target. */
const bouncy = springRows.filter((row) => row.preset.damping < 1).map((row) => row.name)
const overshoot = Math.max(...springRows.map((row) => row.peak)) - 1

const tokenSets = [
  { label: 'Colours', count: names.length },
  { label: 'Type', count: Object.keys(type).length },
  { label: 'Space', count: space.length },
  { label: 'Springs', count: Object.keys(spring).length },
]

export default async function StyleguidePage({ params }: PageProps<'/[lang]/styleguide'>) {
  await englishOnly(params)
  return (
    <main className="mx-auto grid max-w-[96rem] gap-section px-margin py-16">
      <header className="grid gap-6">
        <Eyebrow index="00">Relief, Phase 3</Eyebrow>
        <h1 className="serif m-0 text-h2">Styleguide</h1>
        <p className="m-0 max-w-[60ch]">
          The tokens and primitives the redesign is built from. Colours, sizes and timings below are read from the code, so
          what you see is what the site uses. Press B, or the button, to swap in the Backstage palette.
        </p>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
          <ThemeToggle />
          <nav aria-label="Sections">
            <ul className="flex flex-wrap gap-x-5 gap-y-2">
              {toc.map((item) => (
                <li key={item.id}>
                  <Link href={`#${item.id}`} variant="ui">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </header>

      <Section id="colour" index="01" eyebrow="Colour" title="Paper and ink, and one accent">
        <ul className="grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-4 lg:grid-cols-7">
          {names.map((name) => (
            <li key={name} className="grid content-start gap-2">
              <span
                className="block aspect-[4/3] rounded-card border border-rule"
                style={{ background: `var(--color-${name})` }}
              />
              <span className="ui">{name}</span>
              <Spec>
                {color[name]}
                <br />
                Backstage {backstage[name]}
              </Spec>
            </li>
          ))}
        </ul>
        <p className="m-0 max-w-[60ch] text-small text-ink-muted">
          Contrast ratios are computed at build time. A translucent colour is blended over its background first.
        </p>
        {/* Scrolls sideways on phones: focusable, so the keyboard can scroll it too. */}
        <div className="overflow-x-auto" role="region" aria-label="Contrast ratios" tabIndex={0}>
          <table className="w-full min-w-[36rem] border-collapse text-left">
            <caption className="sr-only">Contrast ratios in both themes</caption>
            <thead>
              <tr className="ui text-ink-muted">
                <th scope="col" className="border-b border-rule py-2 font-normal">Text or line</th>
                <th scope="col" className="border-b border-rule py-2 font-normal">On</th>
                <th scope="col" className="border-b border-rule py-2 font-normal">Used for</th>
                <th scope="col" className="border-b border-rule py-2 text-right font-normal">Needs</th>
                <th scope="col" className="border-b border-rule py-2 text-right font-normal">Paper</th>
                <th scope="col" className="border-b border-rule py-2 text-right font-normal">Backstage</th>
              </tr>
            </thead>
            <tbody>
              {contrastPairs.map(({ fg, bg, use }) => (
                <tr key={`${fg}-${bg}`} className="mono">
                  <td className="border-b border-rule py-2">{fg}</td>
                  <td className="border-b border-rule py-2">{bg}</td>
                  <td className="border-b border-rule py-2">{use}</td>
                  <td className="border-b border-rule py-2 text-right">{minRatio[use] > 1 ? `${minRatio[use]}:1` : 'none'}</td>
                  <td className="border-b border-rule py-2 text-right">{ratio(color[fg], color[bg]).toFixed(2)}:1</td>
                  <td className="border-b border-rule py-2 text-right">{ratio(backstage[fg], backstage[bg]).toFixed(2)}:1</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="m-0 max-w-[60ch] text-small text-ink-muted">
          The seal is for large type and graphics, never for small text. Selected text turns vermilion. With a high contrast
          setting, muted text, rules and borders all become ink.
        </p>
      </Section>

      <Section id="type" index="02" eyebrow="Type" title="Three faces, one test string">
        <p className="m-0 max-w-[60ch]">
          Every face is checked against <span className="mono text-body">{testString}</span>. The serif sets headings and
          short manifesto lines, and never goes under 20 px.
        </p>
        <ul className="grid gap-10">
          {(Object.keys(type) as (keyof typeof type)[]).map((step) => {
            const t = type[step]
            return (
              <li key={step} className="grid gap-2 border-t border-rule pt-4">
                <Spec>
                  text-{step} · {t.size} · line {t.leading} · tracking {t.tracking} · {families[t.family]}
                </Spec>
                {step === 'hero' ? (
                  // Padding for the stacked marks of Ễ, which rise above a 0.9 line.
                  <p className={`${typeClass.hero} m-0 pt-[0.2em]`}>
                    Nguyễn
                    <br />
                    Đông Hồ
                  </p>
                ) : (
                  <p className={`${typeClass[step]} m-0`}>{testString}</p>
                )}
              </li>
            )
          })}
        </ul>
        <p className="m-0 max-w-[60ch] text-small text-ink-muted">
          The hero sample stacks two lines of capitals at line height 0.9, as the hero does. In Fraunces the marks on Ồ graze
          the line above. In Newsreader they overlap it, one reason the hero uses Fraunces (D-027).
        </p>
      </Section>

      <Section id="space" index="03" eyebrow="Space" title="A 4 px scale and a 12-column grid">
        <ul className="grid gap-2">
          {space.map((px) => (
            <li key={px} className="grid grid-cols-[4rem_1fr] items-center gap-4">
              <span className="mono text-ink-muted">{px}</span>
              <span className="block h-3 bg-ink" style={{ width: px }} />
            </li>
          ))}
        </ul>
        <div className="grid gap-3">
          <Spec>
            12 columns from 768 px, 4 below · gutter 24 / 16 px · margin clamp(16px, 4vw, 64px) · sections 128 / 96 px apart
          </Spec>
          <div className="grid h-40 grid-cols-[repeat(var(--columns),minmax(0,1fr))] gap-x-(--gutter) border-y border-rule" aria-hidden="true">
            {Array.from({ length: 12 }, (_, i) => (
              <span key={i} className={`bg-ink/8 ${i >= 4 ? 'hidden md:block' : 'block'}`} />
            ))}
          </div>
        </div>
      </Section>

      <Section id="matter" index="04" eyebrow="Matter" title="Grain, shadows and the seal">
        <div className="grid gap-8 md:grid-cols-3">
          <figure className="m-0 grid gap-3">
            <div className="aspect-square overflow-hidden rounded-card border border-rule">
              <div
                className="size-full [image-rendering:pixelated]"
                style={{
                  // Mid grey, so the contrast boost pushes the grain both ways.
                  background: 'rgb(128 128 128) url(/textures/paper-grain.png) 0 0 / 384px',
                  filter: 'contrast(10)',
                }}
              />
            </div>
            <figcaption className="grid gap-1">
              <span className="ui">Paper grain</span>
              <Spec>
                96 px tile · {grainBytes.toLocaleString('en')} bytes · ±1.1 % · shown 4× larger on grey, contrast ×10
              </Spec>
            </figcaption>
          </figure>
          <figure className="m-0 grid gap-3">
            <div className="grid aspect-square place-items-center gap-6 p-8">
              <div className="h-16 w-full rounded-card bg-paper-raised shadow-lift" />
              <div className="h-16 w-full rounded-card bg-paper-raised shadow-sheet" />
            </div>
            <figcaption className="grid gap-1">
              <span className="ui">Lift, then sheet</span>
              <Spec>Warm, and cast to the lower right: the light comes from the upper left</Spec>
            </figcaption>
          </figure>
          <figure className="m-0 grid gap-3">
            <div className="flex aspect-square items-end justify-center gap-6 p-8">
              <span className="block size-6">
                <Seal />
              </span>
              <span className="block size-12">
                <Seal />
              </span>
              <span className="block size-24">
                <Seal title="NM seal" />
              </span>
            </div>
            <figcaption className="grid gap-1">
              <span className="ui">Seal</span>
              <Spec>24, 48 and 96 px · the letters are holes, so the paper shows through</Spec>
            </figcaption>
          </figure>
        </div>
      </Section>

      <Section id="motion" index="05" eyebrow="Motion" title="Curves, durations and springs">
        <div className="grid gap-8 md:grid-cols-2">
          {(Object.keys(ease) as (keyof typeof ease)[]).map((name) => (
            <figure key={name} className="m-0 grid gap-3">
              <Curve points={ease[name]} label={`Easing curve ${name}`} />
              <figcaption className="grid gap-1">
                <span className="ui">ease-{name}</span>
                <Spec>cubic-bezier({ease[name].join(', ')})</Spec>
              </figcaption>
            </figure>
          ))}
        </div>
        <ul className="grid grid-cols-2 gap-x-6 gap-y-2 md:grid-cols-4">
          {Object.entries(duration).map(([name, seconds]) => (
            <li key={name} className="flex justify-between gap-4 border-b border-rule py-2">
              <span className="ui">{words(name)}</span>
              <span className="mono">{Math.round(seconds * 1000)} ms</span>
            </li>
          ))}
          <li className="flex justify-between gap-4 border-b border-rule py-2">
            <span className="ui">press scale</span>
            <span className="mono">{pressScale}</span>
          </li>
        </ul>
        <ul className="grid grid-cols-2 gap-x-6 gap-y-8 lg:grid-cols-3">
          {springRows.map((row) => (
            <li key={row.name} className="grid gap-2">
              <Plot points={row.points} label={`Step response of the ${row.name} spring`} />
              <span className="ui">{words(row.name)}</span>
              <Spec>
                damping {row.preset.damping.toFixed(1)} · response {row.preset.response} s · peak {row.peak.toFixed(3)}
                <br />
                Motion: stiffness {row.stiffness.toFixed(1)} · damping {row.damping.toFixed(1)}
              </Spec>
            </li>
          ))}
        </ul>
        <p className="m-0 max-w-[60ch] text-small text-ink-muted">
          Each plot covers one and a half response times. Only {bouncy.join(' and ')} go past the target, by{' '}
          {(overshoot * 100).toFixed(1)}&nbsp;%, because they follow a gesture or a fall. With reduced motion, the dots below jump
          to the end.
        </p>
        <SpringReplay presets={springRows.map(({ name, preset }) => ({ name, preset }))} />
      </Section>

      <Section id="primitives" index="06" eyebrow="Primitives" title="The parts every section uses">
        <p className="m-0 max-w-[60ch]">
          Hover, press and Tab through them to see the other states. Disabled and selected are shown as they are.
        </p>

        <div className="grid gap-4">
          <h3 className="ui m-0 text-ink-muted">Button</h3>
          <div className="flex flex-wrap items-center gap-4">
            <Button>Solid</Button>
            <Button variant="outline" href="/CV_NGUYEN_EN.pdf" download>
              Download CV
            </Button>
            <Button variant="quiet" href="/">
              The hero
            </Button>
            <Button disabled>Disabled</Button>
            <Button variant="outline" disabled>
              Disabled
            </Button>
          </div>
        </div>

        <div className="grid gap-4">
          <h3 className="ui m-0 text-ink-muted">Link</h3>
          <p className="m-0 max-w-[60ch]">
            The display face is <Link href="https://fonts.google.com/specimen/Fraunces">Fraunces</Link>, cut to one static
            instance. The relief it carries is on the <Link href="/">home page</Link>.
          </p>
          <div className="flex flex-wrap gap-6">
            <Link href="/" variant="ui">
              The hero
            </Link>
            <Link href="https://github.com/minhouuuuuu" variant="ui">
              GitHub
            </Link>
          </div>
        </div>

        <div className="grid gap-4">
          <h3 className="ui m-0 text-ink-muted">Tag</h3>
          <TagList label="Stack" items={['Next.js', 'Lenis', 'Framer Motion', '3D']} />
          <TagList label="Prototype A, measured" variant="mono" items={['60 fps', '147.5 KB', 'tier high']} />
        </div>

        <div className="grid gap-4">
          <h3 className="ui m-0 text-ink-muted">Pill</h3>
          <PillDemo sets={tokenSets} />
        </div>

        <div className="grid gap-4">
          <h3 className="ui m-0 text-ink-muted">Card and media plane</h3>
          <ul className="grid gap-12 md:grid-cols-2 md:gap-6">
            <li>
              <Card
                href="/projects/wattwiller"
                title="Wattwiller"
                eyebrow={<Eyebrow index="02">Work</Eyebrow>}
                meta="Client · 2024"
                tags={['Web Components', 'Custom Elements']}
                media={
                  <MediaPlane
                    plane="wattwiller"
                    ratio="4 / 3"
                    src="/photo/wattwiller.png"
                    alt="Wattwiller home page: a bottle of mineral water in front of a lake and wooded hills"
                    sizes="(min-width: 48rem) 50vw, 100vw"
                  />
                }
              />
            </li>
            <li>
              <Card
                href="/projects/askar"
                title="Askar"
                eyebrow={<Eyebrow index="03">Work</Eyebrow>}
                meta="Client · 2026"
                tags={['Next.js', 'Lenis', 'Framer Motion', '3D']}
                media={
                  <MediaPlane
                    plane="askar"
                    ratio="4 / 3"
                    src="/photo/askar.png"
                    alt="Askar site: four photo panels on the guides, the yurts, riding for every level and the mountains"
                    sizes="(min-width: 48rem) 50vw, 100vw"
                  />
                }
              />
            </li>
          </ul>
        </div>
      </Section>

      <Section id="sound" index="07" eyebrow="Sound" title="Paper, press and type, made in Web Audio">
        <SoundBoard rows={soundRows} />
      </Section>
    </main>
  )
}
