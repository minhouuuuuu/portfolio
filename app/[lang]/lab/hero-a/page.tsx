import type { Metadata } from 'next'
import { HeroShell } from '@/components/relief/HeroShell'
import { ProtoNotes } from '@/components/relief/ProtoNotes'
import { englishOnly, toolRobots } from '@/lib/i18n/tools'

export const metadata: Metadata = { title: 'Hero A, raking light', robots: toolRobots }

export default async function HeroA({ params }: PageProps<'/[lang]/lab/hero-a'>) {
  await englishOnly(params)
  return (
    <HeroShell
      lang="en"
      variant="a"
      options={[
        {
          key: 'finish',
          label: 'Finish',
          initial: 'letterpress',
          values: [
            { value: 'letterpress', label: 'letterpress' },
            { value: 'blind', label: 'blind' },
          ],
        },
        {
          key: 'font',
          label: 'Display face',
          initial: 'fraunces',
          values: [
            { value: 'fraunces', label: 'Fraunces' },
            { value: 'newsreader', label: 'Newsreader' },
          ],
        },
        {
          key: 'diep',
          label: 'Nacre',
          initial: '1',
          values: [
            { value: '1', label: 'điệp on' },
            { value: '', label: 'off' },
          ],
        },
      ]}
    >
      <ProtoNotes title="A. Raking light">
        <p>
          The name is pressed into the paper. The lamp follows the pointer: low light across the sheet brings the
          relief out, light from above flattens it. Hold the pointer down anywhere on the hero to push the plate
          further in. When you let go, the paper springs back and leaves a fresh print that fades.
        </p>
        <p>
          On a phone the lamp sweeps across once after the print, and &quot;Light with tilt&quot; lets the angle of
          the phone move it. With a keyboard, Tab to the hidden &quot;Hold Space&quot; button and hold{' '}
          <kbd>Space</kbd>. <kbd>O</kbd> or the stats button at the top shows the measurements.
        </p>
      </ProtoNotes>
    </HeroShell>
  )
}
