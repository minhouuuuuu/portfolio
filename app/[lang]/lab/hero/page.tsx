import type { Metadata } from 'next'
import { HeroShell } from '@/components/relief/HeroShell'
import { ProtoNotes } from '@/components/relief/ProtoNotes'
import type { OverlayOption } from '@/components/relief/PrototypeOverlay'
import { engineSettings, hero } from '@/lib/relief/hero'
import { englishOnly, toolRobots } from '@/lib/i18n/tools'

// The hero the site will use, as lib/relief/hero.ts sets it (D-029).

export const metadata: Metadata = { title: 'Hero', robots: toolRobots }

const settings = engineSettings(hero)

const options: OverlayOption[] = [
  {
    key: 'finish',
    label: 'Finish',
    initial: settings.finish,
    values: [
      { value: 'letterpress', label: 'letterpress' },
      { value: 'blind', label: 'blind' },
    ],
  },
  ...(settings.proof === undefined
    ? []
    : [
        {
          key: 'proof',
          label: 'Proof under the type',
          initial: settings.proof,
          values: [
            { value: '1', label: 'proof on' },
            { value: '', label: 'off' },
          ],
        },
      ]),
  {
    key: 'font',
    label: 'Display face',
    initial: hero.display,
    values: [
      { value: 'fraunces', label: 'Fraunces' },
      { value: 'newsreader', label: 'Newsreader' },
    ],
  },
  {
    key: 'diep',
    label: 'Nacre',
    initial: settings.diep,
    values: [
      { value: '1', label: 'điệp on' },
      { value: '', label: 'off' },
    ],
  },
]

export default async function Hero({ params }: PageProps<'/[lang]/lab/hero'>) {
  await englishOnly(params)
  return (
    <HeroShell lang="en" variant={hero.variant} display={hero.display} settings={settings} options={options}>
      <ProtoNotes title="The hero">
        <p>
          This is the hero chosen at the end of Phase 2, set in <code>lib/relief/hero.ts</code>. Prototype {hero.variant.toUpperCase()}{' '}
          is on. The other setup, the name set in type, is one commented line away in the same file.
        </p>
      </ProtoNotes>
    </HeroShell>
  )
}
