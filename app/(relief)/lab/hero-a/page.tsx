import type { Metadata } from 'next'
import { HeroShell } from '@/components/relief/HeroShell'
import { ProtoNotes } from '@/components/relief/ProtoNotes'

export const metadata: Metadata = { title: 'Hero A, raking light' }

export default function HeroA() {
  return (
    <HeroShell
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
          With a keyboard, Tab to the hidden “Hold Space” button and hold <kbd>Space</kbd>. <kbd>O</kbd> shows or
          hides the measurements.
        </p>
      </ProtoNotes>
    </HeroShell>
  )
}
