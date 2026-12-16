import type { Metadata } from 'next'
import { HeroShell } from '@/components/relief/HeroShell'
import { ProtoNotes } from '@/components/relief/ProtoNotes'

export const metadata: Metadata = { title: 'Hero B, ink press' }

export default function HeroB() {
  return (
    <HeroShell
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
          fibres, collects at the edge of each stroke and dries a shade lighter. After about three seconds the paper
          is dry and nothing moves.
        </p>
        <p>
          Click the paper to drop water on it. Where the water is deep enough it lifts the dried ink and pushes it out
          to the edge of the drop. Hold to press, as in A. The overlay says whether the ink runs on WebGPU or WebGL2;
          add <code>?sim=webgl2</code> to the address to compare. <kbd>O</kbd> shows or hides the measurements.
        </p>
      </ProtoNotes>
    </HeroShell>
  )
}
