import type { Metadata } from 'next'
import { HeroShell } from '@/components/relief/HeroShell'
import { ProtoNotes } from '@/components/relief/ProtoNotes'
import { englishOnly, toolRobots } from '@/lib/i18n/tools'

export const metadata: Metadata = { title: 'Hero B, ink press', robots: toolRobots }

export default async function HeroB({ params }: PageProps<'/[lang]/lab/hero-b'>) {
  await englishOnly(params)
  return (
    <HeroShell
      lang="en"
      variant="b"
      options={[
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
      <ProtoNotes title="B. Ink press">
        <p>
          When the plate goes in, its ink and water soak into the paper. The ink creeps a few pixels along the
          fibres and collects at the edge of each stroke. After about two seconds the paper is dry and nothing moves.
        </p>
        <p>
          Click or tap the paper to drop water on it. Where the water is deep enough it lifts the dried ink and pushes
          it out to the rim of the drop, like a watercolour backrun. The drop has no keyboard equivalent yet; holding{' '}
          <kbd>Space</kbd> on the hidden button presses, as in A.
        </p>
        <p>
          The stats say whether the ink runs on WebGPU or WebGL2. Add <code>?sim=webgl2</code> to the address to
          force the second. <kbd>O</kbd> or the stats button at the top shows the measurements.
        </p>
      </ProtoNotes>
    </HeroShell>
  )
}
